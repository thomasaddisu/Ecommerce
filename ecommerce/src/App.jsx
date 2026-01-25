import { Routes, Route} from 'react-router'
import HomePage from './pages/HomePage'
import CheckoutPage from './pages/CheckoutPage'
import './App.css'
import OrdersPage from './pages/OrdersPage'
import TrackingPage from './pages/TrackingPage'



function App() {
  return (
    <>
      <Routes>
        <Route path='/' element={<HomePage/>}> </Route>
        <Route path='checkout' element={<CheckoutPage/>} />
        <Route path='orders' element={<OrdersPage/>} />
        <Route path='tracking' element={<TrackingPage/>} />
      </Routes>
      
    </>
  )
}

export default App
