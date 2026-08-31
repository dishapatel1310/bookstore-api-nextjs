import * as authController from "../../../../controllers/auth.controller.js";

export async function POST(req) {
  return await authController.handleRegister(req);
}
