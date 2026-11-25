const EMPLOYEE_TEMPLATE_HEADERS = [
  "Employee Type",
  "Employee License",
  "Title",
  "First Name",
  "Middle Name",
  "Last Name",
  "Employee Email (Company)",
  "Employee Email (Personal)",
  "Phone Number",
  "Date of Birth",
  "Gender",
  "Religion",
  "Marital Status",
  "Category",
  "Number of Children",
  "Employment Date",
  "Staff ID",
  "Branch",
  "Division",
  "Business Unit",
  "Annual Salary",
  "Cadre",
  "Cadre Step",
  "Salary Scheme",
  "Tax Authority",
  "Tax ID",
  "RSA ID",
  "PFA",
  "Bank Name",
  "Account Number",
  "Bank Verification Number",
  "National Identification Number",
  "Next-of-Kin First Name",
  "Next-of-Kin Last Name",
  "Next-of-Kin Relationship",
  "Next-of-Kin Phone",
  "Next-of-Kin Email",
  "Next-of-Kin Address",
  "Beneficiary First Name",
  "Beneficiary Last Name",
  "Beneficiary Relationship",
  "Beneficiary Phone",
  "Beneficiary Email",
  "Beneficiary Address",
  "Custom Phone Number",
]

const encoder = new TextEncoder()

function crc32(bytes: Uint8Array) {
  let crc = 0xffffffff
  for (const byte of bytes) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
  }
  return (crc ^ 0xffffffff) >>> 0
}

function littleEndian(value: number, bytes: number) {
  return Array.from(
    { length: bytes },
    (_, index) => (value >>> (index * 8)) & 0xff,
  )
}

function concat(parts: Uint8Array[]) {
  const output = new Uint8Array(
    parts.reduce((total, part) => total + part.length, 0),
  )
  let offset = 0
  parts.forEach((part) => {
    output.set(part, offset)
    offset += part.length
  })
  return output
}

type ZipFile = {
  name: string
  content: string
}

function zipStore(files: ZipFile[]) {
  const localParts: Uint8Array[] = []
  const centralParts: Uint8Array[] = []
  let localOffset = 0

  files.forEach((file) => {
    const name = encoder.encode(file.name)
    const data = encoder.encode(file.content)
    const checksum = crc32(data)
    const localHeader = new Uint8Array([
      ...littleEndian(0x04034b50, 4),
      ...littleEndian(20, 2),
      ...littleEndian(0, 2),
      ...littleEndian(0, 2),
      ...littleEndian(0, 2),
      ...littleEndian(0, 2),
      ...littleEndian(checksum, 4),
      ...littleEndian(data.length, 4),
      ...littleEndian(data.length, 4),
      ...littleEndian(name.length, 2),
      ...littleEndian(0, 2),
    ])
    const localFile = concat([localHeader, name, data])
    localParts.push(localFile)

    const centralHeader = new Uint8Array([
      ...littleEndian(0x02014b50, 4),
      ...littleEndian(20, 2),
      ...littleEndian(20, 2),
      ...littleEndian(0, 2),
      ...littleEndian(0, 2),
      ...littleEndian(0, 2),
      ...littleEndian(0, 2),
      ...littleEndian(checksum, 4),
      ...littleEndian(data.length, 4),
      ...littleEndian(data.length, 4),
      ...littleEndian(name.length, 2),
      ...littleEndian(0, 2),
      ...littleEndian(0, 2),
      ...littleEndian(0, 2),
      ...littleEndian(0, 2),
      ...littleEndian(0, 4),
      ...littleEndian(localOffset, 4),
    ])
    centralParts.push(concat([centralHeader, name]))
    localOffset += localFile.length
  })

  const locals = concat(localParts)
  const central = concat(centralParts)
  const end = new Uint8Array([
    ...littleEndian(0x06054b50, 4),
    ...littleEndian(0, 2),
    ...littleEndian(0, 2),
    ...littleEndian(files.length, 2),
    ...littleEndian(files.length, 2),
    ...littleEndian(central.length, 4),
    ...littleEndian(locals.length, 4),
    ...littleEndian(0, 2),
  ])
  return concat([locals, central, end])
}

function columnName(index: number) {
  let current = index + 1
  let result = ""
  while (current > 0) {
    const remainder = (current - 1) % 26
    result = String.fromCharCode(65 + remainder) + result
    current = Math.floor((current - 1) / 26)
  }
  return result
}

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;")
}

export function downloadXlsxTemplate({
  headers,
  sheetName,
  fileName,
}: {
  headers: string[]
  sheetName: string
  fileName: string
}) {
  const cells = headers
    .map((header, index) => {
      return `<c r="${columnName(index)}1" t="inlineStr"><is><t>${escapeXml(header)}</t></is></c>`
    })
    .join("")
  const files = [
    {
      name: "[Content_Types].xml",
      content: `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`,
    },
    {
      name: "_rels/.rels",
      content: `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    },
    {
      name: "xl/workbook.xml",
      content: `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${escapeXml(sheetName)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    },
    {
      name: "xl/_rels/workbook.xml.rels",
      content: `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
    },
    {
      name: "xl/worksheets/sheet1.xml",
      content: `<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1">${cells}</row></sheetData></worksheet>`,
    },
  ]
  const blob = new Blob([zipStore(files)], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = fileName
  anchor.click()
  URL.revokeObjectURL(url)
}

export function downloadEmployeeTemplate() {
  downloadXlsxTemplate({
    headers: EMPLOYEE_TEMPLATE_HEADERS,
    sheetName: "Employees",
    fileName: "notchhr-employee-data-template.xlsx",
  })
}
