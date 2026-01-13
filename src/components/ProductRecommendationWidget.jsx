import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Search, ChevronRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSupabase } from "@/contexts/SupabaseContext";
import { useNavigate } from "react-router-dom";
import ProductCard from "@/components/ProductCard";
import { formatPrice } from "@/data/products";
import { getProductUrl } from "@/lib/slugUtils";

const ProductRecommendationWidget = ({ isOpen, onClose }) => {
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [selectedRoutine, setSelectedRoutine] = useState(null);
  const [selectedProblemData, setSelectedProblemData] = useState(null);
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [skinProblems, setSkinProblems] = useState([]);
  const [routineTypes, setRoutineTypes] = useState([]);
  const [loadingSkinProblems, setLoadingSkinProblems] = useState(false);
  const { supabase } = useSupabase();
  const navigate = useNavigate();

  // Fetch skin problems from database on component mount
  useEffect(() => {
    if (isOpen) {
      fetchSkinProblems();
    }
  }, [isOpen]);

  const fetchSkinProblems = async () => {
    if (!supabase) return;

    setLoadingSkinProblems(true);
    try {
      const { data, error } = await supabase
        .from('skin_problems')
        .select('*')
        .order('name', { ascending: true });

      if (error) {
        console.error('Error fetching skin problems:', error);
        setSkinProblems([]);
      } else {
        console.log('Skin problems loaded:', data);
        setSkinProblems(data || []);
      }
    } catch (error) {
      console.error('Error in fetchSkinProblems:', error);
      setSkinProblems([]);
    } finally {
      setLoadingSkinProblems(false);
    }
  };

  // Fetch available routine types for the selected problem
  useEffect(() => {
    if (selectedProblem) {
      fetchAvailableRoutines();
    } else {
      setRoutineTypes([]);
      setSelectedRoutine(null);
    }
  }, [selectedProblem]);

  const fetchAvailableRoutines = async () => {
    if (!supabase || !selectedProblem) return;

    try {
      console.log('Fetching routines for problem:', selectedProblem);
      
      // Get all routine_type values for this skin_problem from subcategory_skin_rules
      const { data, error } = await supabase
        .from('subcategory_skin_rules')
        .select('routine_type')
        .eq('skin_problem_id', selectedProblem)
        .not('routine_type', 'is', null);

      if (error) {
        console.error('Error fetching routines:', error);
        setRoutineTypes([]);
        return;
      }

      // Get unique routine types
      const uniqueRoutines = [...new Set((data || []).map(r => r.routine_type))];
      console.log('Available routines for this problem:', uniqueRoutines);
      
      const routineLabels = {
        morning: { label: '🌅 صباحي (Morning)', value: 'morning' },
        night: { label: '🌙 ليلي (Night)', value: 'night' },
        special: { label: '✨ خاص (Special)', value: 'special' }
      };

      const formattedRoutines = uniqueRoutines
        .map(r => routineLabels[r] || { label: r, value: r })
        .filter(r => r);

      setRoutineTypes(formattedRoutines);
      
      // Auto-select first routine if available
      if (formattedRoutines.length > 0) {
        setSelectedRoutine(formattedRoutines[0].value);
      }
    } catch (error) {
      console.error('Error in fetchAvailableRoutines:', error);
      setRoutineTypes([]);
    }
  };

  // Fetch products when both problem and routine are selected
  useEffect(() => {
    if (selectedProblem && selectedRoutine) {
      fetchRecommendedProducts();
    } else {
      setRecommendedProducts([]);
    }
  }, [selectedProblem, selectedRoutine]);

  const fetchRecommendedProducts = async () => {
    if (!supabase || !selectedProblem || !selectedRoutine) return;

    setLoading(true);
    try {
      // Find the selected problem data
      const problemData = skinProblems.find((p) => p.id === selectedProblem);
      if (!problemData) {
        console.error('Problem not found:', selectedProblem);
        return;
      }
      
      setSelectedProblemData(problemData);
      console.log('Selected problem:', problemData);
      console.log('Selected routine:', selectedRoutine);

      // Step 1: Get all subcategory_ids from subcategory_skin_rules that match
      // skin_problem_id AND routine_type
      const { data: ruleData, error: ruleError } = await supabase
        .from('subcategory_skin_rules')
        .select('subcategory_id')
        .eq('skin_problem_id', selectedProblem)
        .eq('routine_type', selectedRoutine);

      if (ruleError) {
        console.error('Error fetching subcategory rules:', ruleError);
        setRecommendedProducts([]);
        return;
      }

      const subcategoryIds = (ruleData || []).map(r => r.subcategory_id);
      console.log('Matching subcategory IDs:', subcategoryIds);

      if (subcategoryIds.length === 0) {
        console.log('No matching subcategories found');
        setRecommendedProducts([]);
        return;
      }

      // Step 2: Get all published products in these subcategories
      const { data: products, error: productError } = await supabase
        .from('products')
        .select('id, name, description, price, discounted_price, is_discounted, main_image_url, category, subcategory_id, slug, published')
        .in('subcategory_id', subcategoryIds)
        .eq('published', true)
        .limit(12);

      if (productError) {
        console.error('Error fetching products:', productError);
        setRecommendedProducts([]);
        return;
      }

      console.log('Fetched products:', products);

      // Shuffle and limit to 8 products
      const shuffled = (products || [])
        .sort(() => Math.random() - 0.5)
        .slice(0, 8);
      
      setRecommendedProducts(shuffled);
      console.log('Final recommended products:', shuffled.length);
    } catch (error) {
      console.error('Error in fetchRecommendedProducts:', error);
      setRecommendedProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleProductClick = (product) => {
    navigate(getProductUrl(product));
    onClose();
  };

  const getRoutineTypeEmoji = (type) => {
    const emojis = {
      morning: '🌅',
      night: '🌙',
      special: '✨'
    };
    return emojis[type] || '💊';
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: -400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -400, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="fixed left-0 top-0 h-full w-full max-w-md bg-white shadow-2xl overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 bg-gradient-to-r from-pink-400 to-rose-300 text-white p-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="h-6 w-6" />
                <h2 className="text-xl font-bold">أداة التوصيات</h2>
              </div>
              <button
                onClick={onClose}
                className="p-1 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="h-6 w-6" strokeWidth={2} />
              </button>
            </div>

            {/* Content Area */}
            <div className="p-6">
              {!selectedProblem ? (
                // Step 1: Problem Selection
                <div>
                  <p className="text-gray-600 mb-6 text-sm">
                    اختري المشكلة التي تواجهينها لنقدم لك المنتجات المناسبة
                  </p>

                  {loadingSkinProblems ? (
                    <div className="flex flex-col items-center justify-center py-8">
                      <div className="inline-block w-10 h-10 rounded-full border-3 border-pink-200 border-t-pink-500 animate-spin"></div>
                      <p className="text-sm text-gray-600 mt-4">جاري تحميل المشاكل...</p>
                    </div>
                  ) : skinProblems.length > 0 ? (
                    <div className="space-y-3">
                      {skinProblems.map((problem) => (
                        <motion.button
                          key={problem.id}
                          onClick={() => setSelectedProblem(problem.id)}
                          className="w-full flex items-center justify-between p-4 rounded-xl border-2 border-gray-200 hover:border-pink-400 hover:bg-pink-50 transition-all group"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <div className="flex items-center gap-3 text-right">
                            <span className="text-3xl">{problem.emoji || '💊'}</span>
                            <div className="text-right">
                              <div className="font-semibold text-gray-800">{problem.name}</div>
                              {problem.name_en && (
                                <div className="text-xs text-gray-500">{problem.name_en}</div>
                              )}
                            </div>
                          </div>
                          <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-pink-500 transition-colors" />
                        </motion.button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8">
                      <Search className="h-12 w-12 text-gray-300 mb-3" />
                      <p className="text-gray-600 text-sm">لم يتم العثور على مشاكل بشرة</p>
                    </div>
                  )}
                </div>
              ) : !selectedRoutine ? (
                // Step 2: Routine Selection
                <div>
                  <motion.button
                    onClick={() => setSelectedProblem(null)}
                    className="mb-4 text-pink-600 hover:text-pink-700 font-semibold flex items-center gap-2 text-sm"
                    whileHover={{ x: 4 }}
                  >
                    <ChevronRight className="h-4 w-4 rotate-180" />
                    عودة
                  </motion.button>

                  <div className="mb-6">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-3xl">{selectedProblemData?.emoji || '💊'}</span>
                      <h3 className="text-lg font-bold text-gray-800">
                        {selectedProblemData?.name}
                      </h3>
                    </div>
                    {selectedProblemData?.description && (
                      <p className="text-sm text-gray-600">
                        {selectedProblemData.description}
                      </p>
                    )}
                  </div>

                  <p className="text-gray-600 mb-4 text-sm">
                    اختري الروتين المناسب:
                  </p>

                  {routineTypes.length > 0 ? (
                    <div className="space-y-3">
                      {routineTypes.map((routine) => (
                        <motion.button
                          key={routine.value}
                          onClick={() => setSelectedRoutine(routine.value)}
                          className="w-full flex items-center justify-between p-4 rounded-xl border-2 border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition-all group"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <div className="flex items-center gap-3 text-right">
                            <span className="text-3xl">{getRoutineTypeEmoji(routine.value)}</span>
                            <div className="font-semibold text-gray-800">{routine.label}</div>
                          </div>
                          <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-blue-500 transition-colors" />
                        </motion.button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8">
                      <Search className="h-12 w-12 text-gray-300 mb-3" />
                      <p className="text-gray-600 text-sm">لا توجد أنواع روتين متاحة لهذه المشكلة</p>
                      <Button
                        onClick={() => setSelectedProblem(null)}
                        className="mt-4 gradient-bg text-white"
                        size="sm"
                      >
                        اختر مشكلة أخرى
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                // Step 3: Products View
                <div>
                  <motion.button
                    onClick={() => {
                      setSelectedRoutine(null);
                      setSelectedProblem(null);
                      setSelectedProblemData(null);
                    }}
                    className="mb-4 text-pink-600 hover:text-pink-700 font-semibold flex items-center gap-2 text-sm"
                    whileHover={{ x: 4 }}
                  >
                    <ChevronRight className="h-4 w-4 rotate-180" />
                    عودة
                  </motion.button>

                  <div className="mb-6">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-3xl">{selectedProblemData?.emoji || '💊'}</span>
                      <h3 className="text-lg font-bold text-gray-800">
                        {selectedProblemData?.name}
                      </h3>
                    </div>
                    <div className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full mt-2">
                      {getRoutineTypeEmoji(selectedRoutine)} {routineTypes.find(r => r.value === selectedRoutine)?.label}
                    </div>
                  </div>

                  {loading ? (
                    <div className="flex flex-col items-center justify-center py-12">
                      <div className="inline-block w-12 h-12 rounded-full border-3 border-pink-200 border-t-pink-500 animate-spin"></div>
                      <p className="text-sm text-gray-600 mt-4">
                        جاري البحث عن المنتجات...
                      </p>
                    </div>
                  ) : recommendedProducts.length > 0 ? (
                    <div className="space-y-4">
                      {recommendedProducts.map((product, index) => (
                        <motion.div
                          key={product.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          onClick={() => handleProductClick(product)}
                          className="p-4 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 hover:from-pink-50 hover:to-rose-50 cursor-pointer transition-all group border border-gray-200 hover:border-pink-300"
                        >
                          {/* Product Image */}
                          {product.main_image_url && (
                            <div className="w-full h-32 bg-white rounded-lg overflow-hidden mb-3 border border-gray-200">
                              <img
                                src={product.main_image_url}
                                alt={product.name}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                              />
                            </div>
                          )}

                          {/* Product Info */}
                          <div>
                            <h4 className="font-bold text-gray-900 text-sm line-clamp-2 mb-2">
                              {product.name}
                            </h4>

                            {/* Price and Button */}
                            <div className="flex items-center justify-between">
                              <p className="text-pink-600 font-bold text-sm">
                                {formatPrice(
                                  product.is_discounted && product.discounted_price
                                    ? product.discounted_price
                                    : product.price
                                )}
                              </p>
                              <Button
                                size="sm"
                                className="gradient-bg text-white text-xs py-1 h-auto px-3"
                              >
                                عرض
                              </Button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12">
                      <Search className="h-12 w-12 text-gray-300 mb-3" />
                      <p className="text-gray-600 text-sm text-center mb-3">
                        عذراً، لا توجد منتجات متاحة لهذا التوليف من المشكلة والروتين حالياً.
                      </p>
                      <Button
                        onClick={() => setSelectedRoutine(null)}
                        className="mt-4 gradient-bg text-white"
                        size="sm"
                      >
                        اختر روتين آخر
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ProductRecommendationWidget;
