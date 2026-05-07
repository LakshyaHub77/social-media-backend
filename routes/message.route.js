import express from "express"
import isAuth from "../middleware/isAuth.js"
import { upload } from "../middleware/multer.js"
import { sendMessage ,getAllMessages,getPreviousChats} from "../controllers/message.controller.js"
const messageRouter=express.Router()


messageRouter.post("/send/:receiverId",isAuth,upload.single("image"),sendMessage)
messageRouter.get("/getAll/:receiverId",isAuth,getAllMessages)
messageRouter.get("/prevChats",isAuth,getPreviousChats)

export default messageRouter