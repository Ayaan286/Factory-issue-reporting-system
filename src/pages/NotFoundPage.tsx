import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, Home } from 'lucide-react';
import PageLayout from '../components/layout/PageLayout';

const NotFoundPage: React.FC = () => {
  return (
    <PageLayout title="Page Not Found - Factory Issue Reporting System">
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <AlertTriangle className="h-20 w-20 text-red-500 mx-auto" />
          <h1 className="mt-4 text-4xl font-extrabold text-gray-900 sm:text-5xl">404</h1>
          <p className="mt-2 text-xl text-gray-500">Page not found</p>
          <p className="mt-4 text-base text-gray-600 max-w-md mx-auto">
            Sorry, we couldn't find the page you're looking for. It might have been moved or doesn't exist.
          </p>
          <div className="mt-10">
            <Link to="/" className="btn-primary inline-flex items-center">
              <Home className="h-5 w-5 mr-2" />
              Go back home
            </Link>
          </div>
        </motion.div>
      </div>
    </PageLayout>
  );
};

export default NotFoundPage;