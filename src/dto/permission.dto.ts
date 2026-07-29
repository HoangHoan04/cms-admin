export interface PermissionItem {
  key: string;
  pathWebs?: string[];
  pathApis?: { controllerChild?: string; method?: string }[];
  checked?: boolean;
  code?: string;
  [key: string]: any;
}
