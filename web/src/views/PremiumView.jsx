import React from 'react';
import { motion } from 'framer-motion';
import { Download, Smartphone, Apple, ArrowRight, Star, Zap } from 'lucide-react';
import { BottomNav } from '../components/BottomNav';

export const PremiumView = ({ globalStyles, currentView, setCurrentView }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const handleGooglePlay = () => {
    window.open('https://play.google.com/store/apps/details?id=com.leo.elopositor&pli=1', '_blank');
  };

  const handleAppStore = () => {
    // Enlace de App Store - actualizar cuando esté disponible
    window.open('https://apps.apple.com/app/el-opositor', '_blank');
  };

  return (
    <div className={`min-h-screen ${globalStyles.background}`}>
      <motion.div
        className="max-w-2xl mx-auto px-4 py-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="text-center mb-8">
          <h1 className={`text-4xl font-bold mb-2 ${globalStyles.heading}`}>
            Acceso Premium
          </h1>
          <p className={globalStyles.text}>
            Desbloquea todas las funciones descargando nuestra app
          </p>
        </motion.div>

        {/* Features */}
        <motion.div variants={itemVariants} className="mb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { icon: Zap, text: 'Modo offline' },
              { icon: Star, text: 'Contenido exclusivo' },
              { icon: Smartphone, text: 'Mejor experiencia' },
              { icon: Download, text: 'Sincronización' }
            ].map((feature, idx) => (
              <div key={idx} className={`flex items-center gap-3 p-4 rounded-lg ${globalStyles.cardBg} border border-opacity-20`}>
                <feature.icon className="w-5 h-5 text-blue-500" />
                <span className={globalStyles.text}>{feature.text}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Download Options */}
        <motion.div variants={itemVariants} className="space-y-4">
          {/* Google Play Button */}
          <motion.button
            onClick={handleGooglePlay}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full p-6 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold text-lg shadow-lg transition-all"
          >
            <div className="flex items-center justify-center gap-3">
              <Smartphone className="w-6 h-6" />
              <span>Descargar en Google Play</span>
              <ArrowRight className="w-5 h-5" />
            </div>
            <p className="text-sm text-blue-100 mt-2">Para dispositivos Android</p>
          </motion.button>

          {/* App Store Button */}
          <motion.button
            onClick={handleAppStore}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full p-6 rounded-xl bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-900 hover:to-black text-white font-bold text-lg shadow-lg transition-all"
          >
            <div className="flex items-center justify-center gap-3">
              <Apple className="w-6 h-6" />
              <span>Descargar en App Store</span>
              <ArrowRight className="w-5 h-5" />
            </div>
            <p className="text-sm text-gray-300 mt-2">Para dispositivos iOS</p>
          </motion.button>
        </motion.div>

        {/* Info Box */}
        <motion.div
          variants={itemVariants}
          className={`mt-8 p-6 rounded-xl ${globalStyles.cardBg} border border-opacity-20`}
        >
          <p className={`text-sm ${globalStyles.text} text-center`}>
            💡 <strong>Consejo:</strong> La versión web tiene funcionalidades limitadas.
            La app móvil ofrece la experiencia completa con offline, notificaciones y más.
          </p>
        </motion.div>

        {/* Back Button */}
        <motion.button
          variants={itemVariants}
          onClick={() => setCurrentView('menu')}
          className={`w-full mt-8 py-3 rounded-lg ${globalStyles.secondaryBg} ${globalStyles.text} font-semibold hover:opacity-80 transition-opacity`}
        >
          Volver al menú
        </motion.button>
      </motion.div>

      <BottomNav currentView={currentView} setCurrentView={setCurrentView} />
    </div>
  );
};
