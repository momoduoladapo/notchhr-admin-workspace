import employee01 from "@/imports/employee-avatars/employee-01.jpg";
import employee02 from "@/imports/employee-avatars/employee-02.jpg";
import employee03 from "@/imports/employee-avatars/employee-03.jpg";
import employee04 from "@/imports/employee-avatars/employee-04.jpg";
import employee05 from "@/imports/employee-avatars/employee-05.jpg";
import employee06 from "@/imports/employee-avatars/employee-06.jpg";
import employee07 from "@/imports/employee-avatars/employee-07.jpg";
import employee08 from "@/imports/employee-avatars/employee-08.jpg";
import employee09 from "@/imports/employee-avatars/employee-09.jpg";
import employee10 from "@/imports/employee-avatars/employee-10.jpg";
import employee11 from "@/imports/employee-avatars/employee-11.jpg";
import employee12 from "@/imports/employee-avatars/employee-12.jpg";
import employee13 from "@/imports/employee-avatars/employee-13.jpg";
import employee14 from "@/imports/employee-avatars/employee-14.jpg";
import employee15 from "@/imports/employee-avatars/employee-15.jpg";
import employee16 from "@/imports/employee-avatars/employee-16.jpg";
import employee17 from "@/imports/employee-avatars/employee-17.jpg";
import employee18 from "@/imports/employee-avatars/employee-18.jpg";
import employee19 from "@/imports/employee-avatars/employee-19.jpg";
import employee20 from "@/imports/employee-avatars/employee-20.jpg";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { cn } from "./ui/utils";

const EMPLOYEE_PHOTOS = [
  employee01,
  employee02,
  employee03,
  employee04,
  employee05,
  employee06,
  employee07,
  employee08,
  employee09,
  employee10,
  employee11,
  employee12,
  employee13,
  employee14,
  employee15,
  employee16,
  employee17,
  employee18,
  employee19,
  employee20,
] as const;

const NAMED_PHOTOS: Record<string, string> = {
  "esther sos": employee12,
  "chika oseni": employee06,
  "sarah neworg": employee01,
  "idris adeniji": employee07,
  "ahmad adeniji": employee08,
  "eyimofe adeniji": employee04,
  "kenny adeniji": employee03,
  "victoria adeniji": employee05,
  "folashade adeniji": employee17,
  "peter peter": employee10,
  "amaka eze": employee01,
  "john adewale": employee03,
  "grace okafor": employee06,
  "sarah mensah": employee04,
  "daniel eze": employee07,
  "tunde balogun": employee08,
  "fatima bello": employee12,
  "kemi adeyemi": employee17,
  "ngozi eze": employee20,
  "daniel okafor": employee03,
  "grace emmanuel": employee01,
  "samuel adeyemi": employee07,
  "amina bello": employee12,
  "chinedu eze": employee08,
  "tolu ibrahim": employee09,
  "ngozi okeke": employee20,
  "ibrahim musa": employee10,
  "funke adebayo": employee17,
  "david nwosu": employee11,
  "zainab lawal": employee05,
  "kelvin udo": employee18,
  "michael johnson": employee15,
  "hannah ferdi": employee02,
  "gemini gem": employee04,
  "grace shark": employee06,
  "joy chuks": employee05,
  "joy joe": employee17,
  "dafe ogu": employee16,
  "amara musa": employee12,
  "tolu kalu": employee11,
  "bright mensah": employee14,
};

function normalizeName(name: string) {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

function nameHash(name: string) {
  return [...normalizeName(name)].reduce((hash, character) => ((hash * 31) + character.charCodeAt(0)) >>> 0, 0);
}

// Portraits for directory employees, so the same person has one photo everywhere.
const FEMALE_PHOTOS = [employee01, employee02, employee05, employee12, employee06, employee17, employee04, employee20, employee19] as const;
const MALE_PHOTOS = [employee03, employee07, employee10, employee08, employee14, employee09, employee11, employee15, employee16, employee18, employee13] as const;
const DIRECTORY_PHOTOS = new Map<string, string>();

export function photoForEmployee(name: string, gender: "Female" | "Male", id: number) {
  const photos = gender === "Female" ? FEMALE_PHOTOS : MALE_PHOTOS;
  return photos[(nameHash(normalizeName(name)) + id) % photos.length];
}

export function registerEmployeePhotos(entries: ReadonlyArray<readonly [string, string]>) {
  entries.forEach(([name, photo]) => DIRECTORY_PHOTOS.set(normalizeName(name), photo));
}

export function employeePhoto(name: string) {
  const normalized = normalizeName(name);
  return DIRECTORY_PHOTOS.get(normalized) ?? NAMED_PHOTOS[normalized] ?? EMPLOYEE_PHOTOS[nameHash(normalized) % EMPLOYEE_PHOTOS.length];
}

export function employeeInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join("")
    .toUpperCase();
}

export function EmployeeAvatar({
  name,
  src,
  className,
  imageClassName,
  fallbackClassName,
}: {
  name: string;
  src?: string;
  className?: string;
  imageClassName?: string;
  fallbackClassName?: string;
}) {
  return (
    <Avatar className={cn("aspect-square", className, "!rounded-full")}>
      <AvatarImage
        src={src || employeePhoto(name)}
        alt={`${name} profile photo`}
        className={cn("aspect-square object-center", imageClassName, "!rounded-full !object-cover")}
      />
      <AvatarFallback
        delayMs={150}
        className={cn("aspect-square bg-primary/10 text-xs font-semibold text-primary dark:bg-selected dark:text-primary-text", fallbackClassName, "!rounded-full")}
      >
        {employeeInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
