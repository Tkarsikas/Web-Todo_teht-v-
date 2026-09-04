import { Router } from 'express'
import { auth } from '../helper/auth.js'
import { getTasks, createTask, deleteTask } from '../controllers/TaskController.js'
import { errorHandler } from '../controllers/ErrorHandler.js'

const router = Router()

router.get("/", getTasks)
router.post("/", auth, createTask)
router.delete("/:id", auth, deleteTask)
router.use(errorHandler)

export default router

// router.use((err, req, res, _next) => {
//     const statusCode = err.status || 500
//     res.status(statusCode).json({
//         error: {
//             message: err.message,
//             status: statusCode
//         }
//     })
// })

// router.delete('/:id', auth, (req, res,next) => {
//     const { id } = req.params
//     pool.query('delete from task WHERE id = $1',
//         [id],
//         (err, result) => {
//             if (err) {
//                 return next(err)
//             }
//             if (result.rowCount === 0) {
//                 const error = new Error('Task not found')
//                 error.status = 404
//                 return next(error)
//             }
//             return res.status(200).json({id:id})
//         })
//     })

// router.get('/', (req, res, next) => {
    //     pool.query('SELECT * FROM task', (err, result) => {
        //         if(err){
            //             return next (err)
            //         }
            //         res.status(200).json(result.rows || [])
            //     })
            // })
            
            // router.post('/', auth, (req, res, next) => {
                //     const { task } = req.body
                //     if(!task) {
                    //         return (res.status(400).json({error: 'Task is required'}))   
                    //     }
                    //     pool.query('INSERT INTO task (description) VALUES ($1) returning *',
                    //         [task.description], 
                    //         (err, result) => {
                        //         if(err){
                            //             return next(err)
                            //         }
                            //         res.status(201).json({id: result.rows[0].id, description: task.description})
                            //     })
                            // })