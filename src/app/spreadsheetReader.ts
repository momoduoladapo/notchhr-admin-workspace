// Reads the first worksheet of an XLSX file (or a CSV file) into rows of text cells.
// XLSX files are ZIP archives; entries are stored or deflated, and deflated entries are
// expanded with the browser's DecompressionStream.

export type SheetRows = string[][];

const decoder = new TextDecoder();

async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === "undefined") throw new Error("This browser cannot read compressed spreadsheets. Save the file as CSV and try again.");
  const stream = new Blob([data as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function unzip(buffer: ArrayBuffer): Promise<Map<string, () => Promise<string>>> {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  let end = -1;
  for (let index = buffer.byteLength - 22; index >= Math.max(0, buffer.byteLength - 65557); index -= 1) {
    if (view.getUint32(index, true) === 0x06054b50) { end = index; break; }
  }
  if (end < 0) throw new Error("The file is not a valid XLSX spreadsheet.");
  const count = view.getUint16(end + 10, true);
  let offset = view.getUint32(end + 16, true);
  const entries = new Map<string, () => Promise<string>>();
  for (let index = 0; index < count; index += 1) {
    if (view.getUint32(offset, true) !== 0x02014b50) throw new Error("The file is not a valid XLSX spreadsheet.");
    const method = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const localOffset = view.getUint32(offset + 42, true);
    const name = decoder.decode(bytes.subarray(offset + 46, offset + 46 + nameLength));
    entries.set(name, async () => {
      const localNameLength = view.getUint16(localOffset + 26, true);
      const localExtraLength = view.getUint16(localOffset + 28, true);
      const start = localOffset + 30 + localNameLength + localExtraLength;
      const data = bytes.subarray(start, start + compressedSize);
      if (method === 0) return decoder.decode(data);
      if (method === 8) return decoder.decode(await inflateRaw(data));
      throw new Error("The spreadsheet uses an unsupported compression method.");
    });
    offset += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

const parseXml = (text: string) => new DOMParser().parseFromString(text, "application/xml");
const byTag = (node: Document | Element, tag: string) => Array.from(node.getElementsByTagNameNS("*", tag));

function columnIndex(reference: string) {
  const letters = /^[A-Z]+/i.exec(reference)?.[0].toUpperCase() ?? "";
  return letters.split("").reduce((total, letter) => total * 26 + letter.charCodeAt(0) - 64, 0) - 1;
}

async function readXlsx(buffer: ArrayBuffer): Promise<SheetRows> {
  const entries = await unzip(buffer);
  const read = async (name: string) => { const entry = entries.get(name); return entry ? entry() : null; };

  // The first sheet in the workbook, resolved through the workbook relationships.
  let sheetPath = "xl/worksheets/sheet1.xml";
  const workbook = await read("xl/workbook.xml");
  const relations = await read("xl/_rels/workbook.xml.rels");
  if (workbook && relations) {
    const firstSheet = byTag(parseXml(workbook), "sheet")[0];
    const relationId = firstSheet?.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id") ?? firstSheet?.getAttribute("r:id");
    const target = byTag(parseXml(relations), "Relationship").find(item => item.getAttribute("Id") === relationId)?.getAttribute("Target");
    if (target) sheetPath = target.startsWith("/") ? target.slice(1) : `xl/${target.replace(/^\.\//, "")}`;
  }
  const sheet = await read(sheetPath);
  if (!sheet) throw new Error("The spreadsheet has no worksheet.");

  const sharedText = await read("xl/sharedStrings.xml");
  const shared = sharedText ? byTag(parseXml(sharedText), "si").map(item => byTag(item, "t").map(text => text.textContent ?? "").join("")) : [];

  const rows: SheetRows = [];
  byTag(parseXml(sheet), "row").forEach((row, rowPosition) => {
    const rowNumber = Number(row.getAttribute("r")) || rowPosition + 1;
    const cells: string[] = [];
    byTag(row, "c").forEach((cell, cellPosition) => {
      const reference = cell.getAttribute("r");
      const column = reference ? columnIndex(reference) : cellPosition;
      const type = cell.getAttribute("t");
      const value = byTag(cell, "v")[0]?.textContent ?? "";
      let text = value;
      if (type === "s") text = shared[Number(value)] ?? "";
      else if (type === "inlineStr") text = byTag(cell, "t").map(item => item.textContent ?? "").join("");
      else if (type === "b") text = value === "1" ? "TRUE" : "FALSE";
      cells[column] = text;
    });
    rows[rowNumber - 1] = Array.from(cells, cell => cell ?? "");
  });
  return Array.from(rows, row => row ?? []);
}

function readCsv(text: string): SheetRows {
  const rows: SheetRows = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const source = text.replace(/^﻿/, "");
  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (quoted) {
      if (character === '"' && source[index + 1] === '"') { cell += '"'; index += 1; }
      else if (character === '"') quoted = false;
      else cell += character;
    } else if (character === '"') quoted = true;
    else if (character === ",") { row.push(cell); cell = ""; }
    else if (character === "\n" || character === "\r") {
      if (character === "\r" && source[index + 1] === "\n") index += 1;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += character;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

/** Reads a spreadsheet file. Supported: .xlsx and .csv. */
export async function readSpreadsheet(file: File): Promise<SheetRows> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".csv")) return readCsv(await file.text());
  if (name.endsWith(".xlsx")) return readXlsx(await file.arrayBuffer());
  throw new Error("Select an XLSX or CSV spreadsheet file.");
}

/** A short fingerprint of the file contents, used to notice a file that was already imported. */
export async function fileFingerprint(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  if (globalThis.crypto?.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", buffer);
    return Array.from(new Uint8Array(digest).slice(0, 16), byte => byte.toString(16).padStart(2, "0")).join("");
  }
  let hash = 2166136261;
  new Uint8Array(buffer).forEach(byte => { hash = Math.imul(hash ^ byte, 16777619) >>> 0; });
  return `${file.size}-${hash.toString(16)}`;
}

/** Spreadsheet dates: Excel serial numbers, YYYY-MM-DD, or DD/MM/YYYY. Returns YYYY-MM-DD, "" for empty, or null if invalid. */
export function parseSheetDate(value: string): string | null {
  const text = value.trim();
  if (!text) return "";
  const iso = (year: number, month: number, day: number) => {
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
    return date.toISOString().slice(0, 10);
  };
  let match = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ].*)?$/.exec(text);
  if (match) return iso(Number(match[1]), Number(match[2]), Number(match[3]));
  match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text);
  if (match) return iso(Number(match[3]), Number(match[2]), Number(match[1]));
  if (/^\d+(\.\d+)?$/.test(text)) {
    const serial = Math.floor(Number(text));
    if (serial > 0 && serial < 2958466) return new Date(Date.UTC(1899, 11, 30) + serial * 86400000).toISOString().slice(0, 10);
  }
  return null;
}
