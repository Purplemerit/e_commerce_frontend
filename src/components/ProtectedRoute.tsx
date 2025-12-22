import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
    children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    if (!user.id) {
        return <Navigate to="/login" replace />;
    }

    return <>{children}</>;
}
