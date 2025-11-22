import './App.css'
import FamarkContactForm from './companants/FamarkContactForm'
import backgroundImage from '../public/login_background_dark.svg'

function App() {
  return (
    <div
      className="min-h-screen bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      <FamarkContactForm />
    </div>
  )
}

export default App
