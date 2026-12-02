import {useState} from "react";
import Navbar from "./components/Navbar.js"
import VolunteerHome from "./pages/VolunteerHome.js";
import VolunteerRequests from "./pages/VolunteerRequests.js";


function App() {
  const [page, setPage] = useState("VolunteerHome")

  return (
    <div>
      <Navbar setPage={setPage}/>

      {page === "VolunteerHome" && <VolunteerHome/>}
      {page === "VolunteerRequests" && <VolunteerRequests/>}
    </div>
    
  )
}

export default App;
