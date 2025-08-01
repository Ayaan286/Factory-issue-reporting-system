import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Factory, Code, Heart } from 'lucide-react';

const Footer: React.FC = () => {
  const { t } = useLanguage();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-800 text-white py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center">
              <Factory className="h-8 w-8 text-primary" />
              <span className="ml-2 text-xl font-bold">{t('app.title')}</span>
            </div>
            <p className="mt-2 text-sm text-gray-300">
              A comprehensive solution for tracking and resolving factory issues efficiently.
            </p>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-gray-300 hover:text-white transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-white transition-colors">
                  Contact
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-white transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-white transition-colors">
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4">Support</h3>
            <p className="text-sm text-gray-300 mb-2">
              Need help with the platform?
            </p>
            <a
              href="mailto:support@factory-issues.com"
              className="text-primary hover:text-primary-dark transition-colors"
            >
              support@factory-issues.com
            </a>
            <p className="text-sm text-gray-300 mt-4">
              Call our support team:
            </p>
            <a
              href="tel:+11234567890"
              className="text-primary hover:text-primary-dark transition-colors"
            >
              +1 (123) 456-7890
            </a>
          </div>
        </div>
        
        <div className="mt-8 pt-6 border-t border-gray-700 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-gray-400">
            © {currentYear} Factory Issue Reporting System. All rights reserved.
          </p>
          <div className="flex items-center mt-4 md:mt-0">
            <span className="text-sm text-gray-400 flex items-center">
              Made with <Heart className="h-4 w-4 text-red-500 mx-1" /> and <Code className="h-4 w-4 text-blue-400 mx-1" />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;