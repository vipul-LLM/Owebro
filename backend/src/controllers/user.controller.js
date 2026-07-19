import { asyncHandler } from "../utils/asyncHandler.js";
import { apiError } from "../utils/apiError.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { apiResponse } from "../utils/apiResponse.js";
import jwt from "jsonwebtoken"
const generateAccessAndRefreshTokens = async(userId)=>{
try {
    const user = await User.findById(userId)
    const accessToken = user.generateAccessToken()
     const refreshToken = user.generateRefreshToken()

     user.refreshToken = refreshToken
    await  user.save({ validateBeforeSave : false })
    return {accessToken , refreshToken}
} catch (error) {
    throw new apiError (500, "something went wrong while generating the refresh and access token")
    
}

}
const registerUser = asyncHandler(async (req, res) => {
    console.log("🔥 registerUser called");
    // full name email number profile avatar and pass GET USER DETAIL FROM FRONTEND 
    // VALIDATION 
    //  - NOT EMPTY 
    // CHECK IF IF ALREADY USER EXIST
    // CHECK FOR IMAGES , CHECK FOR AVATAR 
    // UPLOAD THEM TO CLOUDINARY, AVATAR 
    //  CREATE A USER OBJECT - CREATE ENTRY IN DB 
    //  REMOVE PASSWORD AND REFRESH TOKEN FIELD FROM RESPONSE 
    // CHECK FOR USER CREATION 
    // return res agar nhi hua hai toh error bhejdo 
    const { fullname, email, username, password } = req.body
    
    if (
        [fullname, email, username, password].some((field => field?.trim() === ""))

    ) {
        throw new apiError(400, "all fields are required ")
    }
    const existUser = await User.findOne({
        $or: [{ username }, { email }]
    })
    if (existUser) {
        throw new apiError(409, "User with same  email or username already exists ")
    }
   const avatarLocalPath = req.files?.avatar?.[0]?.path;
   

   
   let avatar = null;
if (avatarLocalPath) {
  avatar = await uploadOnCloudinary(avatarLocalPath);
}
    

   


    const user = await User.create({
        fullname,
        avatar: avatar?.url || "",
       
        email,
        password,
        username: username.toLowerCase()
    })


    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )
    if (!createdUser) {
        throw new apiError(400, "somemting went wrong while registering the user ")

    }
    return res.status(201).json(
        new apiResponse(200, createdUser, "registered successfully")

    )
})

const loginUser = asyncHandler(async (req, res) => {
    // tu kuch lega user se kya lega like username ya phir gamil and pasword 
    // fir usi password aur username ka banda dhundhega 
    const {email, username , password } = req.body;
    if(!username && !email){
        throw new apiError (400, "username or email is required ")
    }
    const user = await User.findOne( { 
        $or : [{username}, {email}]
     })
     if(!user){
        throw new apiError(400, "the user with the given username or email is not registered")
     }
     const isPasswordValid = await user.isPasswordCorrect(password)
    
     if(!isPasswordValid){
        throw new apiError (401, "Invalid user credentials")
     }
    const {accessToken , refreshToken} =  await generateAccessAndRefreshTokens(user._id)

const logInUser = await User.findById(user._id).select( " -password -refeshToken")

const options = {
    httpOnly : true,
    secure : true,

}
return res.status(200)
.cookie("accessToken", accessToken , options)
.cookie("refreshToken" , refreshToken , options)
.json(
    new apiResponse(
        200,
        {
            user:  logInUser , accessToken , refreshToken
        },
        "User logged in succesfully"
    )
)





})
const logoutUser = asyncHandler(async(req,res) =>{
 await    User.findByIdAndUpdate(
        req.user._id,
        {
            $set : {
                refreshToken : undefined
            }
        },
        {
            new : true
        }
    )
    const options = {
        httpOnly : true,
        secure : true
    }

    return res.status(200).clearCookie("accessToken", options )
    .clearCookie("refershToken" , options)
    .json(new apiResponse(200, "user logged out "))
    
})
const refereshAccessToken = asyncHandler(async(req,res)=>{

const incomingrefreshtoken = req.cookies.refreshToken || req.body.refreshToken

if(!incomingrefreshtoken){
    throw new apiError (401, "unathorized request ")
}

try {
    const decodedToken = jwt.verify(
        incomingrefreshtoken,
        process.env.REFRESH_TOKEN_SECRET
    )
    
    const user = await User.findById(decodedToken?._id)
    
    if(!user){
        throw new apiError(401, "invalid refresh token")
    }
    if(incomingrefreshtoken !== user?.refreshToken){
        throw new apiError(401, "refesh token is expiry or used")
    }
    const options = {
        httpOnly : true,
        secure : true
    }
     const {newrefreshToken, accessToken} =await generateAccessAndRefreshTokens(user._id)
    return res 
    .status(200)
    .cookie("accessToken", accessToken)
    .cookie("refershToken", newrefreshToken)
    .json(
        new apiResponse(
            200, 
            {accessToken, newrefreshToken},
            "accestoken refeshed "
        )
    )
} catch (error) {
    throw new apiError(401, error?.message || "invalid refreshtoken")

    
}
})
const changeCurrentPassword = asyncHandler(async(req,res)=>{
const {oldPassword , newPassword} = req.body

const user = await User.findById(req.user?._id)
const isPasswordCorrect = await user.isPasswordCorrect(oldPassword)
if(!isPasswordCorrect){
    throw new apiError(400, "invalid old password")

}
user.password = newPassword
await user.save({validateBeforeSave : false})
    return res.status(200).json(new apiResponse(200,{}, "password is changed successfully" ))
})
const getcurrentuser = asyncHandler(async(req,res)=> {
    return res
    .status(200)
    .json(new apiResponse(200, req.user, "current user fetched"))
})
const updateAccountDetails = asyncHandler(async (req,res)=>{

    const {fullname , email} = req.body
    if(!fullname || !email){
        throw new apiError(400,"all fields are required")
    }
    const user  = await User.findByIdAndUpdate(req.user?._id,
        {
            $set : {
                fullname : fullname,
                email : email
            }
        },
        {
            new : true
        }
    ).select("-password")
  return res.status(200).json(new apiResponse(200, user, "account details updated"))

})
const updateUserAvatar = asyncHandler(async(req, res)=> {
  const avatarlocalpath =  req.file?.path
  if(!avatarlocalpath){
    throw new apiError(400, "avatar file is missing ")


  }
  const avatar = await uploadOnCloudinary(avatarlocalpath)
  if(!avatar.url){
    throw new apiError(400, "avatar url in missing ")

  }
 const user =  await User.findByIdAndUpdate(
    req.user?._id,
    {
        $set :{
            avatar : avatar.url
        }


    },
    {new : true}
  ).select("-password")

  return res
    .status(200)
    .json(new apiResponse(200, user, "avatar is updated")) 
})
const getUserByEmail = asyncHandler(async (req, res) => {
  const { email } = req.query;

  if (!email) {
    throw new apiError(400, "Email is required");
  }

  const user = await User.findOne({ email }).select("-password -refreshToken");

  if (!user) {
    throw new apiError(404, "No user found with this email");
  }

  return res.status(200).json(new apiResponse(200, user, "User found"));
});
export { registerUser
    , loginUser, logoutUser,
    refereshAccessToken,

    changeCurrentPassword,
     getcurrentuser,
     updateAccountDetails,
     updateUserAvatar,
     getUserByEmail






 } 