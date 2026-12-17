
import { Outlet } from 'react-router';
import Navbar from './header/navbar.tsx'

const App = ()=>{

  return(
  
  <>
 <Navbar></Navbar>
 <Outlet></Outlet>

  </>)

}

export default App;