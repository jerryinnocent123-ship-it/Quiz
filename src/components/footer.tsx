function Footer() {
  return (
    <footer className="w-full bg-black text-white text-center py-6 border-t border-gray-800">
      <p className="text-sm sm:text-base font-medium tracking-wide">
        &copy; {new Date().getFullYear()} BM Quiz. Tous droits réservés.
      </p>
    </footer>
  );
}

export default Footer;