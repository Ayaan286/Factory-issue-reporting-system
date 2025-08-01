import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Factory, ClipboardList, Users, Shield, ArrowRight } from 'lucide-react';
import PageLayout from '../components/layout/PageLayout';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { UserRole } from '../types';

const HomePage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const features = [
    {
      title: 'Issue Reporting',
      description: 'Quickly report issues with our intuitive form. Add photos, location details, and priority levels.',
      icon: <ClipboardList className="h-8 w-8 text-primary" />,
    },
    {
      title: 'Real-time Tracking',
      description: 'Follow the progress of reported issues from submission to resolution with real-time updates.',
      icon: <ArrowRight className="h-8 w-8 text-primary" />,
    },
    {
      title: 'Role-Based Access',
      description: 'Different views and capabilities for workers, managers, and administrators.',
      icon: <Users className="h-8 w-8 text-primary" />,
    },
    {
      title: 'Secure & Reliable',
      description: 'Enterprise-grade security ensures your factory data remains protected and available.',
      icon: <Shield className="h-8 w-8 text-primary" />,
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
        ease: 'easeOut',
      },
    },
  };

  return (
    <PageLayout title="Factory Issue Reporting System">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                Factory Issue Reporting System
              </h1>
              <p className="text-xl md:text-2xl mb-8 text-blue-100">
                A streamlined solution for reporting, tracking, and resolving issues in your factory environment.
              </p>
              {isAuthenticated ? (
                <button
                  onClick={() => navigate('/dashboard')}
                  className="btn-primary bg-white text-blue-700 hover:bg-blue-50 px-6 py-3 text-lg shadow-lg hover:shadow-xl"
                >
                  Go to Dashboard
                </button>
              ) : (
                <button
                  onClick={() => navigate('/login')}
                  className="btn-primary bg-white text-blue-700 hover:bg-blue-50 px-6 py-3 text-lg shadow-lg hover:shadow-xl"
                >
                  Get Started
                </button>
              )}
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex justify-center"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-white opacity-10 rounded-full blur-3xl"></div>
                <Factory className="h-48 w-48 text-white" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900">
              Designed for Every Factory Role
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our platform adapts to your needs whether you're reporting issues on the floor, managing teams, or overseeing operations.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow"
              >
                <div className="rounded-full bg-blue-50 p-3 inline-flex mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2 text-gray-900">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Role-Specific Section */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900">
              Tailored to Your Role
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our platform provides different features depending on your position in the factory.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl shadow-sm p-8 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-200 rounded-bl-full opacity-50"></div>
              <h3 className="text-2xl font-semibold mb-4 text-blue-900">Workers</h3>
              <ul className="space-y-2 text-blue-800">
                <li className="flex items-center">
                  <span className="mr-2">✓</span> Report issues with photos
                </li>
                <li className="flex items-center">
                  <span className="mr-2">✓</span> Track issue status
                </li>
                <li className="flex items-center">
                  <span className="mr-2">✓</span> Receive fix notifications
                </li>
                <li className="flex items-center">
                  <span className="mr-2">✓</span> Simple dashboard view
                </li>
              </ul>
              {(!isAuthenticated || user?.role !== UserRole.WORKER) && (
                <div className="mt-6">
                  <button 
                    onClick={() => navigate('/login')}
                    className="btn bg-blue-600 text-white hover:bg-blue-700"
                  >
                    Worker Login
                  </button>
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl shadow-sm p-8 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-orange-200 rounded-bl-full opacity-50"></div>
              <h3 className="text-2xl font-semibold mb-4 text-orange-900">Managers</h3>
              <ul className="space-y-2 text-orange-800">
                <li className="flex items-center">
                  <span className="mr-2">✓</span> Assign & prioritize issues
                </li>
                <li className="flex items-center">
                  <span className="mr-2">✓</span> Track team performance
                </li>
                <li className="flex items-center">
                  <span className="mr-2">✓</span> Department analytics
                </li>
                <li className="flex items-center">
                  <span className="mr-2">✓</span> Resource allocation
                </li>
              </ul>
              {(!isAuthenticated || user?.role !== UserRole.MANAGER) && (
                <div className="mt-6">
                  <button 
                    onClick={() => navigate('/login')}
                    className="btn bg-orange-600 text-white hover:bg-orange-700"
                  >
                    Manager Login
                  </button>
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl shadow-sm p-8 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-purple-200 rounded-bl-full opacity-50"></div>
              <h3 className="text-2xl font-semibold mb-4 text-purple-900">Administrators</h3>
              <ul className="space-y-2 text-purple-800">
                <li className="flex items-center">
                  <span className="mr-2">✓</span> Full system control
                </li>
                <li className="flex items-center">
                  <span className="mr-2">✓</span> User management
                </li>
                <li className="flex items-center">
                  <span className="mr-2">✓</span> Comprehensive analytics
                </li>
                <li className="flex items-center">
                  <span className="mr-2">✓</span> System configuration
                </li>
              </ul>
              {(!isAuthenticated || user?.role !== UserRole.ADMIN) && (
                <div className="mt-6">
                  <button 
                    onClick={() => navigate('/login')}
                    className="btn bg-purple-600 text-white hover:bg-purple-700"
                  >
                    Admin Login
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to streamline your factory operations?</h2>
            <p className="text-xl mb-8 text-blue-100 max-w-3xl mx-auto">
              Join thousands of factories already using our system to improve efficiency and reduce downtime.
            </p>
            <button
              onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
              className="btn-primary bg-white text-blue-700 hover:bg-blue-50 px-8 py-3 text-lg shadow-lg hover:shadow-xl"
            >
              {isAuthenticated ? 'Go to Dashboard' : 'Get Started Now'}
            </button>
          </motion.div>
        </div>
      </section>
    </PageLayout>
  );
};

export default HomePage;