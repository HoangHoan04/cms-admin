import { ROUTES } from "@/common/constants";
import AppLayout from "@/layout/AppLayout";
import LoginPage from "@/pages/auth/LoginPage";
import EmergencyManagerPage from "@/pages/main/campaign-manager/emergency-manager";
import PlaylistManagerPage from "@/pages/main/campaign-manager/playlist-manager";
import AddPlaylistPage from "@/pages/main/campaign-manager/playlist-manager/wizard/AddPlaylistPage";
import DetailPlaylistPage from "@/pages/main/campaign-manager/playlist-manager/detail";
import EditPlaylistPage from "@/pages/main/campaign-manager/playlist-manager/wizard/EditPlaylistPage";
import ScheduleManagerPage from "@/pages/main/campaign-manager/schedule-manager";
import ScheduleAssignPage from "@/pages/main/campaign-manager/schedule-manager/assign";
import TimeSlotManagerPage from "@/pages/main/campaign-manager/time-slot-manager";
import MediaManagerPage from "@/pages/main/content-manager/media-manager";
import DeviceGroupManagerPage from "@/pages/main/device-manager/device-group-manager";
import DeviceManagerPage from "@/pages/main/device-manager/device-list";
import DeviceDetailPage from "@/pages/main/device-manager/device-list/detail";
import EditDevicePage from "@/pages/main/device-manager/device-list/EditDevicePage";
import DeviceMonitorPage from "@/pages/main/device-manager/device-monitor";
import DevicePendingPage from "@/pages/main/device-manager/device-pending";
import HomePage from "@/pages/main/home";
import BranchManagerPage from "@/pages/main/hr-manager/branch-manager";
import CompanyManagerPage from "@/pages/main/hr-manager/company-manager";
import DepartmentManagerPage from "@/pages/main/hr-manager/department-manager";
import EmployeeManagerPage from "@/pages/main/hr-manager/employee-manager";
import EmployeeFormPage from "@/pages/main/hr-manager/employee-manager/add";
import DetailEmployeePage from "@/pages/main/hr-manager/employee-manager/detail";
import LayoutManagerPage from "@/pages/main/layout-manager/layout-list";
import AddLayoutPage from "@/pages/main/layout-manager/layout-list/AddLayoutPage";
import DetailLayoutPage from "@/pages/main/layout-manager/layout-list/DetailLayoutPage";
import EditLayoutPage from "@/pages/main/layout-manager/layout-list/EditLayoutPage";
import ScreenResolutionManagerPage from "@/pages/main/layout-manager/screen-resolution";
import ActionLogManagerPage from "@/pages/main/report-manager/action-log";
import DisplayAvailabilityPage from "@/pages/main/report-manager/display-availability";
import PlayLogManagerPage from "@/pages/main/report-manager/play-log";
import AssignPermissionPage from "@/pages/main/role-manager/assign-permission";
import RoleListPage from "@/pages/main/role-manager/role-list";
import RoleEmployeePage from "@/pages/main/role-manager/role-list/RoleEmployeePage";
import AppearancePage from "@/pages/main/system-settings/appearance";
import SessionManagerPage from "@/pages/main/system-settings/session-manager";
import UserManagerPage from "@/pages/main/system-settings/user-manager";
import NotFound from "@/pages/other/NotFound";
import { Route, Routes } from "react-router-dom";
import PrivateRoute from "./PrivateRoute";

export default function AppRoutes() {
  return (
    <>
      <Routes>
        {/* Route Public */}
        <Route path={ROUTES.AUTH.LOGIN.path} element={<LoginPage />} />

        {/* Route Protected bằng AppLayout */}
        <Route element={<PrivateRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<HomePage />} />
            <Route
              path={ROUTES.MAIN.CONTENT_MANAGER.children.MEDIA_MANAGER.path}
              element={<MediaManagerPage />}
            />
            <Route
              path={ROUTES.MAIN.LAYOUT_MANAGER.children.LAYOUT_LIST.path}
              element={<LayoutManagerPage />}
            />
            <Route
              path={ROUTES.MAIN.LAYOUT_MANAGER.children.LAYOUT_LIST.children.ADD_LAYOUT.path}
              element={<AddLayoutPage />}
            />
            <Route
              path={ROUTES.MAIN.LAYOUT_MANAGER.children.LAYOUT_LIST.children.EDIT_LAYOUT.path}
              element={<EditLayoutPage />}
            />
            <Route
              path={ROUTES.MAIN.LAYOUT_MANAGER.children.LAYOUT_LIST.children.DETAIL_LAYOUT.path}
              element={<DetailLayoutPage />}
            />
            <Route
              path={ROUTES.MAIN.LAYOUT_MANAGER.children.SCREEN_RESOLUTION.path}
              element={<ScreenResolutionManagerPage />}
            />

            <Route
              path={ROUTES.MAIN.CAMPAIGN_MANAGER.children.PLAYLIST_MANAGER.path}
              element={<PlaylistManagerPage />}
            />
            <Route
              path={
                ROUTES.MAIN.CAMPAIGN_MANAGER.children.PLAYLIST_MANAGER.children.ADD_PLAYLIST.path
              }
              element={<AddPlaylistPage />}
            />
            <Route
              path={
                ROUTES.MAIN.CAMPAIGN_MANAGER.children.PLAYLIST_MANAGER.children.EDIT_PLAYLIST.path
              }
              element={<EditPlaylistPage />}
            />
            <Route
              path={
                ROUTES.MAIN.CAMPAIGN_MANAGER.children.PLAYLIST_MANAGER.children.DETAIL_PLAYLIST.path
              }
              element={<DetailPlaylistPage />}
            />
            <Route
              path={ROUTES.MAIN.CAMPAIGN_MANAGER.children.SCHEDULE_MANAGER.path}
              element={<ScheduleManagerPage />}
            />
            <Route
              path={
                ROUTES.MAIN.CAMPAIGN_MANAGER.children.SCHEDULE_MANAGER.children.ASSIGN_SCHEDULE.path
              }
              element={<ScheduleAssignPage />}
            />
            <Route
              path={ROUTES.MAIN.CAMPAIGN_MANAGER.children.EMERGENCY.path}
              element={<EmergencyManagerPage />}
            />
            <Route
              path={ROUTES.MAIN.CAMPAIGN_MANAGER.children.TIME_SLOT_MANAGER.path}
              element={<TimeSlotManagerPage />}
            />
            <Route
              path={ROUTES.MAIN.DEVICE_MANAGER.children.DEVICE_PENDING.path}
              element={<DevicePendingPage />}
            />
            <Route
              path={ROUTES.MAIN.DEVICE_MANAGER.children.DEVICE_LIST.path}
              element={<DeviceManagerPage />}
            />
            <Route
              path={ROUTES.MAIN.DEVICE_MANAGER.children.DEVICE_LIST.children.DETAIL_DEVICE.path}
              element={<DeviceDetailPage />}
            />
            <Route
              path={ROUTES.MAIN.DEVICE_MANAGER.children.DEVICE_LIST.children.EDIT_DEVICE.path}
              element={<EditDevicePage />}
            />

            <Route path={ROUTES.MAIN.DEVICE_MONITOR.path} element={<DeviceMonitorPage />} />

            <Route
              path={ROUTES.MAIN.DEVICE_MANAGER.children.DEVICE_GROUP_MANAGER.path}
              element={<DeviceGroupManagerPage />}
            />

            <Route
              path={ROUTES.MAIN.REPORTS_MANAGER.children.DISPLAY_AVAILABILITY.path}
              element={<DisplayAvailabilityPage />}
            />
            <Route
              path={ROUTES.MAIN.REPORTS_MANAGER.children.PLAY_LOG.path}
              element={<PlayLogManagerPage />}
            />
            <Route
              path={ROUTES.MAIN.REPORTS_MANAGER.children.ACTION_LOG.path}
              element={<ActionLogManagerPage />}
            />
            <Route
              path={ROUTES.MAIN.HR_MANAGER.children.COMPANY_MANAGER.path}
              element={<CompanyManagerPage />}
            />
            <Route
              path={ROUTES.MAIN.HR_MANAGER.children.BRANCH_MANAGER.path}
              element={<BranchManagerPage />}
            />
            <Route
              path={ROUTES.MAIN.HR_MANAGER.children.DEPARTMENT_MANAGER.path}
              element={<DepartmentManagerPage />}
            />
            <Route
              path={ROUTES.MAIN.HR_MANAGER.children.EMPLOYEE_MANAGER.path}
              element={<EmployeeManagerPage />}
            />
            <Route
              path={ROUTES.MAIN.HR_MANAGER.children.EMPLOYEE_MANAGER.children.ADD_EMPLOYEE.path}
              element={<EmployeeFormPage />}
            />
            <Route
              path={ROUTES.MAIN.HR_MANAGER.children.EMPLOYEE_MANAGER.children.EDIT_EMPLOYEE.path}
              element={<EmployeeFormPage />}
            />
            <Route
              path={ROUTES.MAIN.HR_MANAGER.children.EMPLOYEE_MANAGER.children.DETAIL_EMPLOYEE.path}
              element={<DetailEmployeePage />}
            />

            <Route
              path={ROUTES.MAIN.ROLE_MANAGER.children.ROLE_LIST.path}
              element={<RoleListPage />}
            />
            <Route
              path={ROUTES.MAIN.ROLE_MANAGER.children.ROLE_LIST.children.LIST_ROLE_EMPLOYEE.path}
              element={<RoleEmployeePage />}
            />

            <Route
              path={ROUTES.MAIN.ROLE_MANAGER.children.ASSIGN_PERMISSION.path}
              element={<AssignPermissionPage />}
            />

            <Route
              path={ROUTES.MAIN.SYSTEM_SETTINGS.children.USER_MANAGER.path}
              element={<UserManagerPage />}
            />
            <Route
              path={ROUTES.MAIN.SYSTEM_SETTINGS.children.SESSION_MANAGER.path}
              element={<SessionManagerPage />}
            />
            <Route
              path={ROUTES.MAIN.SYSTEM_SETTINGS.children.APPEARANCE.path}
              element={<AppearancePage />}
            />
          </Route>
        </Route>

        {/* Báo lỗi 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
