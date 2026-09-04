import { signIn, signUp } from '../models/user.js'
import { ApiError } from '../helper/apiError.js'
import { compare, hash } from 'bcrypt'
import jwt from 'jsonwebtoken'


const { sign } = jwt

const signin = async (req, res, next) => {
    try{
        const email = req.body.user?.email?.trim().toLowerCase()
        const password = req.body.user?.password

        if(!email || !password){
            return next(new ApiError('Email and password are required', 400))
        }

        const result = await signIn(email)
        const dbUser = result.rows[0]
        if(!dbUser || !(await compare(password, dbUser.password))){
            return next(new ApiError('Invalid email or password', 401))
        }

        const token = sign(
            { userId: dbUser.id, email: dbUser.email},
            process.env.JWT_SECRET_KEY,
            { expiresIn: '1h'}
        )
        return res.status(200).json({ id: dbUser.id, email: dbUser.email, token })
    } catch (error){
        return next(error)
    }

}

const signup = async (req, res, next) => {
    try{
        const email = req.body.user?.email?.trim().toLowerCase()
        const password = req.body.user?.password

    if(!email || !password){
        return next(new ApiError ('email and password are required', 400))
    }
    const hashedPassword = await hash(password, 10)
    const result = await signUp(email, hashedPassword)
    return res.status(201).json(result.rows[0])
    }catch (error){
        return next(error)
    }
}

export { signin, signup }