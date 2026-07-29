import { useEffect } from "react";
import { BrowserRouter as Router } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import LoadingScreen from "./components/common/LoadingScreen";
import ToastContainer from "./components/common/ToastContainer";
import AppRoutes from "./routes/index";
import { useAuthStore } from "./store/authStore";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function AuthInitializer({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    useAuthStore.getState().initAuth();
  }, []);
  return <>{children}</>;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthInitializer>
          <AppRoutes />
          <ToastContainer />
          <LoadingScreen />
        </AuthInitializer>
      </Router>
    </QueryClientProvider>
  );
}
