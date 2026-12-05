import type { ReactNode } from "react";
import { CompensationModulePage } from "./CompensationRecords";
import type { EmployeeProfileReference } from "./employeeProfileNavigation";
import type { ViewMode } from "./tokens";

export function BenefitsPage(props: {
  onBack: () => void;
  onViewEmployee?: (employee: EmployeeProfileReference) => void;
  openUploadOnMount?: boolean;
  onInitialUploadHandled?: () => void;
  viewMode?: ViewMode;
  navigationControl?: ReactNode;
  horizontalNavigation?: ReactNode;
}) {
  return <CompensationModulePage kind="benefits" {...props} />;
}
