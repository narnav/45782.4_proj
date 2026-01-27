import { useSelector } from "react-redux";
import type { RootState } from "../store/store";

export const useAdmin = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    const isAdmin = user?.role === "admin";
    return isAdmin;
};
