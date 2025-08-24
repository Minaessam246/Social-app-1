import { Router } from "express";
import authSevices from "./auth.sevices";
import { validation } from "../../middleware/validation.middleware";
import * as validators from "./auth.validation"

const router: Router=Router();


router.get("/signup",validation(validators.signup),authSevices.signup)
router.get("/login",validation(validators.login),authSevices.login)
router.get("/confirmEmail",authSevices.confirmEmail)

export default router;
