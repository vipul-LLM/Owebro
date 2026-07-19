import { Router } from "express";
import {
  registerUser,
  loginUser,
  logoutUser,
  refereshAccessToken,
  changeCurrentPassword,
  getcurrentuser,
  updateAccountDetails,
  updateUserAvatar,
  getUserByEmail,
} from "../controllers/user.controller.js";
import { upload } from "../middleware/multer.middleware.js";
import { verifyJWT } from "../middleware/auth.middleware.js";


const router = Router()


router.route("/register").post(
    (req, res, next) => {
        console.log("Register route hit");
        next();
    },
    upload.fields([
        {
            name: "avatar",
            maxCount: 1,
        },
    ]),
    registerUser
);

    router.route("/login").post(loginUser
    )
    //secured routes
    router.route("/logout").post(verifyJWT , logoutUser

    )
      router.route("/refesh-token").post(refereshAccessToken)
      router.route("/current-user").get(verifyJWT, getcurrentuser);
      router.route("/find-by-email").get(verifyJWT, getUserByEmail);
      router.route("/change-password").post(verifyJWT, changeCurrentPassword);
router.route("/update-account").patch(verifyJWT, updateAccountDetails);
router.route("/update-avatar").patch(verifyJWT, upload.single("avatar"), updateUserAvatar);




export default router