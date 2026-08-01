"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from '@/providers/AuthProvider';
import { logout } from '@/services/auth.service';
import { Button } from '@/components/ui/button';

function Header() {
  const router = useRouter();
  const { user, refresh } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const goToHome = () => {
    router.push("/");
    setIsMenuOpen(false);
  };

  const goToQuiz = () => {
    router.push("/quiz");
    setIsMenuOpen(false);
  };

  const goToAbout = () => {
    router.push("/about");
    setIsMenuOpen(false);
  };

  const goToContact = () => {
    router.push("/contact");
    setIsMenuOpen(false);
  };

  const handleDashboard = () => {
    if (!user) return;
    router.push(`/dashboard/${user.role}`);
    setIsMenuOpen(false);
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      await refresh();
      router.push('/');
      router.refresh();
    } finally {
      setIsLoggingOut(false);
      setIsMenuOpen(false);
    }
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen]);

  // Close menu on escape key
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isMenuOpen) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscKey);
    return () => {
      document.removeEventListener("keydown", handleEscKey);
    };
  }, [isMenuOpen]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMenuOpen]);

  return (
    <header className="w-full bg-gradient-to-b from-black to-gray-800 fixed top-0 z-50 shadow-md">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl sm:text-2xl font-bold text-white whitespace-nowrap">
            BM Quiz (Beginner to Master)
          </h1>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            <button onClick={goToHome} className="text-white hover:text-gray-300 transition-colors text-sm sm:text-base whitespace-nowrap">
              Home
            </button>
            <button onClick={goToQuiz} className="text-white hover:text-gray-300 transition-colors text-sm sm:text-base whitespace-nowrap">
              Quiz
            </button>
            <button onClick={goToAbout} className="text-white hover:text-gray-300 transition-colors text-sm sm:text-base whitespace-nowrap">
              About
            </button>
            <button onClick={goToContact} className="text-white hover:text-gray-300 transition-colors text-sm sm:text-base whitespace-nowrap">
              Contact
            </button>
            {user ? (
              <>
                <div className="rounded-full bg-white/10 px-3 py-1 text-sm text-white">
                  {user.username} · {user.role}
                </div>
                <Button variant="secondary" size="sm" onClick={handleDashboard}>
                  Dashboard
                </Button>
                <Button variant="outline" size="sm" onClick={handleLogout} disabled={isLoggingOut} className='text-black'>
                  {isLoggingOut ? 'Déconnexion…' : 'Logout'}
                </Button>
              </>
            ) : (
              <Button variant="secondary" size="sm" onClick={() => router.push('/login')}>
                Login
              </Button>
            )}
          </div>

          {/* Mobile Hamburger Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden flex flex-col space-y-1.5 p-2"
            aria-label="Toggle menu"
          >
            <span className={`block w-7 h-0.5 bg-white transition-all duration-300 ${isMenuOpen ? "rotate-45 translate-y-2" : ""}`} />
            <span className={`block w-7 h-0.5 bg-white transition-all duration-300 ${isMenuOpen ? "opacity-0" : ""}`} />
            <span className={`block w-7 h-0.5 bg-white transition-all duration-300 ${isMenuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="md:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40">
          <div
            ref={menuRef}
            className="fixed top-0 right-0 h-full w-64 bg-gradient-to-b from-black to-gray-800 shadow-xl z-50 animate-slide-in"
          >
            <div className="flex flex-col pt-20 px-6 space-y-4">
              <button onClick={goToHome} className="text-white hover:text-gray-300 transition-colors text-lg py-3 border-b border-gray-700">
                Home
              </button>
              <button onClick={goToQuiz} className="text-white hover:text-gray-300 transition-colors text-lg py-3 border-b border-gray-700">
                Quiz
              </button>
              <button onClick={goToAbout} className="text-white hover:text-gray-300 transition-colors text-lg py-3 border-b border-gray-700">
                About
              </button>
              <button onClick={goToContact} className="text-white hover:text-gray-300 transition-colors text-lg py-3 border-b border-gray-700">
                Contact
              </button>
              <div className="pt-4 space-y-2">
                {user ? (
                  <>
                    <div className="text-sm text-white/80">
                      {user.username} · {user.role}
                    </div>
                    <Button className="w-full" onClick={handleDashboard}>Dashboard</Button>
                    <Button variant="outline" className="w-full text-black" onClick={handleLogout} disabled={isLoggingOut}>
                      {isLoggingOut ? 'Déconnexion…' : 'Logout'}
                    </Button>
                  </>
                ) : (
                  <Button className="w-full" onClick={() => router.push('/login')}>Login</Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Header;