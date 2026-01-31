import { createBrowserRouter, RouterProvider } from "react-router-dom";
import SidebarLayout from "./components/sidebar";
import Task from "./pages/task";
import Team from "./pages/team";
import Folder from "./pages/folder";

const router = createBrowserRouter([
  {
    path: "/",
    element: <SidebarLayout />,
    children: [
      {
        path: "/",
        element: <h1>Home</h1>,
      },
      {
        path: "/tasks",
        element: <h1>Tasks</h1>,
      },
      {
        path: "/tasks/:id",
        element: <Task />,
      },
      {
        path: "/teams",
        element: <h1>Teams</h1>,
      },
      {
        path: "/teams/:id",
        element: <Team />,
      },
      {
        path: "/folders",
        element: <h1>Folders</h1>,
      },
      {
        path: "/folders/:id",
        element: <Folder />,
      }
    ],
  },
]);



export default function App() {

  return (
    <>
      <RouterProvider router={router} />
    </>
  )
}
