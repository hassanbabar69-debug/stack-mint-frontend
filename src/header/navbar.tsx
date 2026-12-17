import image from '../assets/Gemini_Generated_Image_fqhdlafqhdlafqhd-removebg-preview.png'
import { NavLink } from 'react-router';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, loading, logout } = useAuth();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-teal-300' : 'text-neutral-400 hover:text-teal-300'
    }`;

  return (
    <div className="w-full h-16 bg-neutral-900 border-b border-neutral-800">
      <div className="h-full max-w-7xl mx-auto px-6 flex items-center justify-between">

        <div className="flex items-center gap-2">
          <img src={image} className="w-9 h-9" alt="StackMint logo" />
          <p className="text-neutral-100 text-lg font-mono">
            Stack<span className="text-teal-400">Mint</span>
          </p>
        </div>

        <div className="flex items-center gap-8">
          <NavLink to="/" className={linkClass}>Home</NavLink>
          <NavLink to="/how" className={linkClass}>How it works</NavLink>
          <NavLink to="/about" className={linkClass}>About Us</NavLink>
          {user && <NavLink to="/history" className={linkClass}>History</NavLink>}
        </div>

        <div className="flex items-center gap-5 min-w-[160px] justify-end">
          {loading ? null : user ? (
            <>
              <span className="text-sm text-neutral-300">
                Hi, <span className="text-teal-300 font-medium">{user.name}</span>
              </span>
              <button
                onClick={logout}
                className="text-sm font-medium text-neutral-400 hover:text-teal-300 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/signin" className={linkClass}>Sign In</NavLink>
              <NavLink
                to="/signup"
                className="bg-teal-400 text-neutral-950 text-sm font-semibold px-4 py-2 rounded-md hover:bg-teal-300 transition-colors"
              >
                Sign Up
              </NavLink>
            </>
          )}
        </div>

      </div>
    </div>
  );
};

export default Navbar;