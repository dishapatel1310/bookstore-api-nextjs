import * as authController from "../../../../controllers/auth.controller.js";

export async function POST() {
  return await authController.handleLogout();
}
