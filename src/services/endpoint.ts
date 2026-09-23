export const API_ROUTES = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || "http://localhost:4300",
  TIMEOUT: 30000,
  HEADERS: {
    "Content-Type": "application/json",
  },
};

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/api/admin/auth/login",
    LOGOUT: "/api/admin/auth/logout",
    REFRESH_TOKEN: "/api/admin/auth/refresh-token",
    ME: "/api/admin/auth/me",
    UPDATE_PASSWORD: "/api/admin/auth/update-password",
    CHANGE_PASSWORD: "/api/admin/auth/change-password",
    GET_TOKEN_ID: "/api/admin/auth/get-token-id",
    CLEAN_TOKENS: "/api/admin/auth/clean-tokens",
    SESSION_MANAGER: {
      VERIFY_PASSWORD: "/api/admin/auth/session-manager/verify-password",
      PAGINATION: "/api/admin/auth/session-manager/pagination",
      REVOKE: "/api/admin/auth/session-manager/revoke",
      LOCK_DEVICE: "/api/admin/auth/session-manager/lock-device",
      UNLOCK_DEVICE: "/api/admin/auth/session-manager/unlock-device",
    },
  },

  ACTION_LOG: "/api/admin/action-log/pagination",

  UPLOAD_FILE: {
    IMAGE: "/api/upload/upload-file/upload-image",
    AUDIO: "/api/upload/upload-file/upload-audio",
    DOCUMENT: "/api/upload/upload-file/upload-document",
    SINGLE: "/api/upload/upload-file/upload-single",
    BULK_IMAGES: "/api/upload/upload-file/upload-multi",
    S3: "/api/upload/upload-file/upload-s3",
    S3_SINGLE: "/api/upload/upload-file/upload-single-s3",
    S3_MULTI: "/api/upload/upload-file/upload-multi-s3",
    DOWNLOAD_ZIP: "/api/upload/upload-file/download-images-zip",
  },

  COMPANY: {
    PAGINATION: "/api/admin/company/pagination",
    CREATE: "/api/admin/company/create",
    UPDATE: "/api/admin/company/update",
    FIND_BY_ID: "/api/admin/company/find-by-id",
    TOGGLE_STATUS: "/api/admin/company/toggle-status",
    SELECT_BOX: "/api/admin/company/select-box",
    IMPORT_EXCEL: "/api/admin/company/import-excel",
  },

  BRANCH: {
    PAGINATION: "/api/admin/branch/pagination",
    CREATE: "/api/admin/branch/create",
    UPDATE: "/api/admin/branch/update",
    FIND_BY_ID: "/api/admin/branch/find-by-id",
    TOGGLE_STATUS: "/api/admin/branch/toggle-status",
    SELECT_BOX: "/api/admin/branch/select-box",
    IMPORT_EXCEL: "/api/admin/branch/import-excel",
  },

  DEPARTMENT: {
    PAGINATION: "/api/admin/department/pagination",
    CREATE: "/api/admin/department/create",
    UPDATE: "/api/admin/department/update",
    FIND_BY_ID: "/api/admin/department/find-by-id",
    TOGGLE_STATUS: "/api/admin/department/toggle-status",
    SELECT_BOX: "/api/admin/department/select-box",
    IMPORT_EXCEL: "/api/admin/department/import-excel",
  },

  DEVICE_GROUP: {
    PAGINATION: "/api/admin/device-group/pagination",
    CREATE: "/api/admin/device-group/create",
    UPDATE: "/api/admin/device-group/update",
    FIND_BY_ID: "/api/admin/device-group/find-by-id",
    TOGGLE_STATUS: "/api/admin/device-group/toggle-status",
    SELECT_BOX: "/api/admin/device-group/select-box",
  },

  DEVICE: {
    PAGINATION: "/api/admin/device/pagination",
    FIND_BY_ID: "/api/admin/device/find-by-id",
    SELECT_BOX: "/api/admin/device/select-box",
    UPDATE: "/api/admin/device/update",
    PAIR: "/api/admin/device/pair",
    DISCOVER_LOCAL: "/api/admin/device/discover-local",
    TOGGLE_STATUS: "/api/admin/device/toggle-status",
    APPROVE: "/api/admin/device/approve",
    DELETE: "/api/admin/device/delete",
    SEND_COMMAND: "/api/admin/device/send-command",
    HEARTBEATS: "/api/admin/device/heartbeats",
    COMMANDS: "/api/admin/device/commands",
    SCREENSHOTS: "/api/admin/device/screenshots",
  },

  EMPLOYEE: {
    PAGINATION: "/api/admin/employee/pagination",
    CREATE: "/api/admin/employee/create",
    UPDATE: "/api/admin/employee/update",
    FIND_BY_ID: "/api/admin/employee/find-by-id",
    TOGGLE_STATUS: "/api/admin/employee/toggle-status",
    SELECT_BOX: "/api/admin/employee/select-box",
    IMPORT_EXCEL: "/api/admin/employee/import-excel",
  },

  SCREEN_RESOLUTION: {
    PAGINATION: "/api/admin/screen-resolution/pagination",
    CREATE: "/api/admin/screen-resolution/create",
    UPDATE: "/api/admin/screen-resolution/update",
    FIND_BY_ID: "/api/admin/screen-resolution/find-by-id",
    TOGGLE_STATUS: "/api/admin/screen-resolution/toggle-status",
    SELECT_BOX: "/api/admin/screen-resolution/select-box",
  },

  ROLE: {
    PAGINATION: "/api/admin/role/pagination",
    CREATE: "/api/admin/role/create",
    UPDATE: "/api/admin/role/update",
    FIND_BY_ID: "/api/admin/role/find-by-id",
    TOGGLE_STATUS: "/api/admin/role/toggle-status",
    SELECT_BOX: "/api/admin/role/select-box",
    ASSIGN_TO_USER: "/api/admin/role/create-role-employee",
    REMOVE_FROM_USER: "/api/admin/role/remove-role-employee",
    GET_ROLES_BY_USER: "/api/admin/role/load-role-employee",
    IMPORT: "/api/admin/role/import",
    LOAD_ROLE_NODE: "/api/admin/role/load-role-node",
    UPDATE_PERMISSION: "/api/admin/role/update-permission",
    LOAD_EMPLOYEE_BY_ROLE: "/api/admin/role/load-employee-by-role",
    LOAD_EMPLOYEE_NOT_IN_ROLE: "/api/admin/role/load-employee-not-in-role",
  },

  USER: {
    PAGINATION: "/api/admin/user/pagination",
    CREATE: "/api/admin/user/create",
    UPDATE: "/api/admin/user/update",
    FIND_BY_ID: "/api/admin/user/find-by-id",
    TOGGLE_STATUS: "/api/admin/user/toggle-status",
    SELECT_BOX: "/api/admin/user/select-box",
  },

  MEDIA: {
    PAGINATION: "/api/admin/media/pagination",
    CREATE: "/api/admin/media/create",
    UPDATE: "/api/admin/media/update",
    FIND_BY_ID: "/api/admin/media/find-by-id",
    TOGGLE_STATUS: "/api/admin/media/toggle-status",
    SELECT_BOX: "/api/admin/media/select-box",
    IMPORT_YOUTUBE: "/api/admin/media/import-youtube",
    YOUTUBE_INFO: "/api/admin/media/youtube-info",
  },

  LAYOUT: {
    PAGINATION: "/api/admin/layout/pagination",
    CREATE: "/api/admin/layout/create",
    UPDATE: "/api/admin/layout/update",
    FIND_BY_ID: "/api/admin/layout/find-by-id",
    TOGGLE_STATUS: "/api/admin/layout/toggle-status",
    SELECT_BOX: "/api/admin/layout/select-box",
  },

  PLAYLIST: {
    PAGINATION: "/api/admin/playlist/pagination",
    CREATE: "/api/admin/playlist/create",
    UPDATE: "/api/admin/playlist/update",
    FIND_BY_ID: "/api/admin/playlist/find-by-id",
    TOGGLE_STATUS: "/api/admin/playlist/toggle-status",
    SUBMIT_APPROVAL: "/api/admin/playlist/submit-approval",
    APPROVE: "/api/admin/playlist/approve",
    REJECT: "/api/admin/playlist/reject",
    SELECT_BOX: "/api/admin/playlist/select-box",
  },

  PLAYLIST_ITEM: {
    LIST: "/api/admin/playlist-item/list",
    ADD: "/api/admin/playlist-item/add",
    UPDATE: "/api/admin/playlist-item/update",
    REMOVE: "/api/admin/playlist-item/remove",
    REORDER: "/api/admin/playlist-item/reorder",
  },

  PLAYLIST_TARGET: {
    CREATE: "/api/admin/playlist-target/create",
    UPDATE: "/api/admin/playlist-target/update",
    DELETE: "/api/admin/playlist-target/delete",
    FIND_BY_ID: "/api/admin/playlist-target/find-by-id",
    LIST: "/api/admin/playlist-target/list",
    TOGGLE_STATUS: "/api/admin/playlist-target/toggle-status",
  },

  TIME_SLOT: {
    PAGINATION: "/api/admin/time-slot/pagination",
    CREATE: "/api/admin/time-slot/create",
    UPDATE: "/api/admin/time-slot/update",
    FIND_BY_ID: "/api/admin/time-slot/find-by-id",
    TOGGLE_STATUS: "/api/admin/time-slot/toggle-status",
    SELECT_BOX: "/api/admin/time-slot/select-box",
  },

  EMERGENCY_BROADCAST: {
    PAGINATION: "/api/admin/emergency-broadcast/pagination",
    CREATE: "/api/admin/emergency-broadcast/create",
    UPDATE: "/api/admin/emergency-broadcast/update",
    DELETE: "/api/admin/emergency-broadcast/delete",
    FIND_BY_ID: "/api/admin/emergency-broadcast/find-by-id",
    TOGGLE_STATUS: "/api/admin/emergency-broadcast/toggle-status",
  },

  PROOF_OF_PLAY: {
    PAGINATION: "/api/admin/proof-of-play/pagination",
    KPI_STATS: "/api/admin/proof-of-play/kpi-stats",
    DAILY_TREND: "/api/admin/proof-of-play/daily-trend",
  },

  DISPLAY_AVAILABILITY: {
    PAGINATION: "/api/admin/display-availability/pagination",
    KPI_STATS: "/api/admin/display-availability/kpi-stats",
    TREND: "/api/admin/display-availability/trend",
    DEVICE_TIMELINE: "/api/admin/display-availability/device-timeline",
  },
};
