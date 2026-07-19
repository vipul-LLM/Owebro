import { BrowserRouter, Routes, Route } from "react-router-dom";

import Landing from "./pages/Landing";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import GroupDetails from "./pages/GroupDetails";
import Profile from "./pages/Profile";


function App() {
  return (

   
    <BrowserRouter>
      <Routes>

        <Route
          path="/"
          element={<Landing />}
        />
         <Route
          path="/register"
          element={<Register />}
        />

        <Route
        path="/login"
        element={<Login />}
         />
          <Route
           path="/dashboard"
            element={ <Dashboard/>}
             />
             <Route
              path="/groups/:groupId"
               element={<GroupDetails/>} />

       <Route
        path="/profile"
         element={<Profile />} />

       

      </Routes>
    </BrowserRouter>
  );
}

export default App;