import {useState,useEffect} from 'react'
import './App.css'
import axios from 'axios'
import Row from './Row.jsx'

const apiUrl = 'http://localhost:3001'

function App() {
  const [task, setTask] = useState('')
  const [tasks, setTasks] = useState([])

  useEffect(() => {
    axios.get(`${apiUrl}/tasks`)
      .then(response => {
        setTasks(response.data)
      })
      .catch(error => {
        alert(error.response.data ? error.response.data.message : error)
      })
  }, [])
  
  const addTask = (e) => {
    e.preventDefault()
    const newTask = { description: task}
    axios.post(`${apiUrl}/tasks/tasks`, { task: newTask})
    .then(response => {
      setTasks(currentTasks => [...currentTasks, response.data])
      setTask('')
    })
    .catch(error => {
      alert(error.response ? error.response.data.error.message : error)
    })
  }
  const deleteTask = (deleted) => {
    axios.delete(`${apiUrl}/tasks/${deleted}`)
      .then(() => {
        setTasks(currentTasks => currentTasks.filter(item => item.id !== deleted))
      })
      .catch(error => {
        alert(error.response ? error.response.data.error.message : error)
      })
  }

return (
  <div id="container">
    <h3>Todos</h3>
    <form onSubmit={addTask}>
      <input placeholder='Add new task' 
        value={task}
        onChange={event => setTask(event.target.value)}
      />
    </form>
      <ul>
      {
        tasks.map(task => (
          <Row task={task} key={task.id} onDelete={deleteTask} />
        ))
        
      }
    </ul>
  </div>
)
}
export default App
