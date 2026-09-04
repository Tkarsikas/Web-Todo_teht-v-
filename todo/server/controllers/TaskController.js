import { selectAllTasks, insertTask, removeTask } from '../models/task.js'
import { ApiError } from '../helper/apiError.js'

const getTasks = async (req, res, next) => {
    try{
        const result = await selectAllTasks()
        return res.status(200).json(result.rows || [])
    }catch(error){
        return next(error)
    }
}

const createTask = async (req, res, next) => {
    try{
        const description = req.body.task?.description?.trim()

        if(!description){
            // const error = new Error("Task description is required")
            // error.status(400)
            return next(new ApiError('Task description is required', 400))
        }

        const result = await insertTask(description)
        return res.status(201).json(result.rows[0])
    } catch(error){
        return next(error)
    }
}

const deleteTask = async (req, res, next) => {
    try{
        const { id } = req.params

        const result = await removeTask(id)
        if(result.rowCount === 0){
            return next(new ApiError('Task not found', 404))
        }

        return res.status(200).json({ id: Number(id) })
    } catch(error){
        return next(error)
    }
}

export { getTasks, createTask, deleteTask }