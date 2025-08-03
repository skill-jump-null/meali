import React, { useEffect, useState } from 'react';
import Button from '../atoms/Button';
import logo from '../../asset/logo.png';

export interface MainHeaderProps {
  onLoginClick?: () => void;
  activeItem?: string;
  className?: string;
}

const MainHeader: React.FC<MainHeaderProps> = ({ onLoginClick, activeItem, className = '' }) => {
  const [currentActiveItem, setCurrentActiveItem] = useState<string>('');

  const navigationItems = [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'Features', href: '#features' },
  ];

  useEffect(() => {
    const updateActiveItem = () => {
      const hash = window.location.hash.slice(1); // Remove # from hash
      const matchedItem = navigationItems.find((item) => item.href === `#${hash}`);
      if (matchedItem) {
        setCurrentActiveItem(matchedItem.label);
      } else if (hash === '' || hash === 'home') {
        setCurrentActiveItem('Home');
      }
    };

    // Set initial active item
    updateActiveItem();

    // Listen for hash changes
    window.addEventListener('hashchange', updateActiveItem);

    return () => {
      window.removeEventListener('hashchange', updateActiveItem);
    };
  }, []);

  // Use activeItem prop if provided, otherwise use currentActiveItem from URL
  const displayActiveItem = activeItem || currentActiveItem;

  return (
    <header className={`w-full bg-white ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Section */}
          <a href="#home" className="flex items-center space-x-3">
            <img src={logo} alt="메아리 로고" className="h-8 w-auto" />
          </a>

          {/* Navigation */}
          <nav className="flex items-center space-x-8">
            {navigationItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className={`transition-colors duration-200 font-medium ${
                  displayActiveItem === item.label
                    ? 'text-text-primary'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Login Button */}
          <div className="flex items-center">
            <Button
              buttonVariant="filled"
              buttonSize="sm"
              onClick={onLoginClick}
              className="bg-primary hover:bg-primaryDark text-white px-6 py-2 rounded-lg"
            >
              로그인
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default MainHeader;
