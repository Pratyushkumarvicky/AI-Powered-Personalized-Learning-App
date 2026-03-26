import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Autoplay, Pagination, Navigation } from 'swiper/modules';
import { motion } from 'framer-motion';
import { FiExternalLink } from 'react-icons/fi';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

export default function PosterCarousel() {
  const [posters, setPosters] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivePosters = async () => {
      try {
        const { data } = await API.get('/posters/active');
        setPosters(data.data);
      } catch (err) {
        console.error('Failed to load posters', err);
      } finally {
        setLoading(false);
      }
    };
    fetchActivePosters();
  }, []);

  const handlePosterClick = async (poster) => {
    try {
      // Background click analytics tracking
      API.post(`/posters/${poster._id}/click`).catch(e => console.error(e));
      
      // Navigate if URL exists
      if (poster.redirectUrl) {
        window.open(poster.redirectUrl, '_blank');
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="w-full h-[350px] bg-indigo-500/5 rounded-3xl animate-pulse flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (posters.length === 0) return null; // Don't show carousel if no active posters exist

  return (
    <div className="my-10 relative">
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-purple-600">
            Featured Programs & Events
          </h2>
          <p className="text-[var(--text-muted)] mt-1">Discover what's new on SmartTutor</p>
        </div>
      </div>

      <div className="w-full pb-10">
        <Swiper
          effect={'coverflow'}
          grabCursor={true}
          centeredSlides={true}
          slidesPerView={'auto'}
          loop={posters.length > 2} // Only loop if there are enough posters to prevent visual bugs
          autoplay={{
            delay: 4000,
            disableOnInteraction: false,
          }}
          coverflowEffect={{
            rotate: 20, // subtle rotation
            stretch: 0,
            depth: 150, // 3D depth
            modifier: 1,
            slideShadows: true,
          }}
          pagination={{ clickable: true, dynamicBullets: true }}
          modules={[EffectCoverflow, Autoplay, Pagination]}
          className="w-full py-5"
          style={{ paddingBottom: '3rem' }} // Space for pagination dots
        >
          {posters.map((poster) => (
            <SwiperSlide key={poster._id} className="max-w-[800px] w-[85%] sm:w-[70%] md:w-[60%] lg:w-[800px] rounded-3xl overflow-hidden shadow-2xl relative group">
              <motion.div
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.4 }}
                className="w-full h-[250px] md:h-[350px] relative cursor-pointer block bg-gray-900"
                onClick={() => handlePosterClick(poster)}
              >
                {/* Lazy loaded image */}
                <img
                  src={poster.image}
                  alt={poster.title}
                  loading="lazy"
                  className="w-full h-full object-cover opacity-90 group-hover:opacity-60 transition-opacity duration-500"
                  onError={(e) => {
                    e.target.src = 'https://placehold.co/800x400/indigo/white?text=Featured+Event';
                  }}
                />
                
                {/* Persistent overlay for better contrast */}
                <div className="absolute inset-0 bg-gradient-to-t from-gray-950/90 via-gray-900/40 to-transparent"></div>
                
                {/* Content Overlay */}
                <div className="absolute inset-0 p-6 md:p-10 flex flex-col justify-end translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                  <div className="bg-indigo-600 w-12 h-1 mb-4 rounded-full"></div>
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-2 leading-tight">
                    {poster.title}
                  </h3>
                  
                  <p className="text-gray-200 text-sm md:text-base line-clamp-2 md:w-3/4 mb-0 opacity-0 group-hover:opacity-100 h-0 group-hover:h-auto overflow-hidden transition-all duration-500">
                    {poster.description}
                  </p>
                  
                  <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
                    <span className="inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white px-5 py-2.5 rounded-full text-sm font-semibold transition-colors">
                      {poster.redirectUrl ? 'Enroll Now / View Details' : 'View Presentation'} <FiExternalLink />
                    </span>
                  </div>
                </div>
              </motion.div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
      
      {/* Custom CSS for Swiper pagination colors to match our theme */}
      <style dangerouslySetInnerHTML={{__html: `
        .swiper-pagination-bullet { background: var(--text-muted); opacity: 0.5; }
        .swiper-pagination-bullet-active { background: #6366f1; opacity: 1; transform: scale(1.2); }
      `}} />
    </div>
  );
}
