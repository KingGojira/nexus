import { createContext, useContext } from "react";
import type { ModuleId } from "../modules/registry";
export const NavContext = createContext<(id: ModuleId) => void>(() => {});
export const useNavigate = () => useContext(NavContext);
