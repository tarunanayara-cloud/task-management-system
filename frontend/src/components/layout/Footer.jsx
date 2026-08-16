const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-200 p-4 text-sm text-gray-600 flex justify-between items-center mt-auto">
      <div>
        <strong>Copyright &copy; 2026 <a href="#" className="text-blue-600 hover:underline">TaskAdmin</a>.</strong> All rights reserved.
      </div>
      <div className="hidden sm:block">
        <b>Version</b> 1.0.0
      </div>
    </footer>
  );
};

export default Footer;