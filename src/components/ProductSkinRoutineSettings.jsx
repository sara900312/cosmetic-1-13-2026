import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useSupabase } from '@/contexts/SupabaseContext';

const ProductSkinRoutineSettings = ({
  formData,
  onFormDataChange,
  isLoading = false,
  category = '' // Category from product form
}) => {
  const { supabase } = useSupabase();
  const [skinProblems, setSkinProblems] = useState([]);
  const [availableTags, setAvailableTags] = useState([]);
  const [loadingSkinProblems, setLoadingSkinProblems] = useState(false);
  const [tagInput, setTagInput] = useState('');

  // Categories that support routine type (Skincare and Haircare)
  const routineTypeSupportedCategories = ['skincare', 'hair_care'];

  // Predefined product tags
  const predefinedTags = [
    'vegan',
    'fragrance-free',
    'hypoallergenic',
    'cruelty-free',
    'organic',
    'dermatologist-tested',
    'paraben-free',
    'sulfate-free',
    'natural',
    'anti-aging',
    'moisturizing',
    'lightening',
    'hydrating',
  ];

  const routineTypes = [
    { value: '', label: 'بدون تحديد (Not Selected)' },
    { value: 'morning', label: 'صباحي (Morning)' },
    { value: 'night', label: 'ليلي (Night)' },
    { value: 'special', label: 'خاص (Special)' },
  ];

  // Check if current category supports routine type
  const shouldShowRoutineType = () => {
    if (!category) return false;
    return routineTypeSupportedCategories.includes(category.toLowerCase());
  };

  // Fetch skin problems from database
  useEffect(() => {
    const fetchSkinProblems = async () => {
      if (!supabase) return;

      setLoadingSkinProblems(true);
      try {
        const { data, error } = await supabase.from('skin_problems').select('*').order('name', { ascending: true });

        if (error) {
          console.error('Error fetching skin problems:', error);
        } else {
          setSkinProblems(data || []);
        }
      } catch (error) {
        console.error('Error in fetchSkinProblems:', error);
      } finally {
        setLoadingSkinProblems(false);
      }
    };

    fetchSkinProblems();
  }, [supabase]);

  // Handle skin problem selection
  const toggleSkinProblem = (problemId) => {
    const currentProblems = formData.skin_problems || [];
    const updatedProblems = currentProblems.includes(problemId)
      ? currentProblems.filter(id => id !== problemId)
      : [...currentProblems, problemId];

    onFormDataChange({
      skin_problems: updatedProblems
    });
  };

  // Handle routine type change
  const handleRoutineTypeChange = (e) => {
    const value = e.target.value;
    if (['', 'morning', 'night', 'special'].includes(value)) {
      onFormDataChange({
        routine_type: value
      });
    }
  };

  // Handle adding a new tag
  const handleAddTag = (tag) => {
    const trimmedTag = tag.trim().toLowerCase().replace(/\s+/g, '-');
    if (!trimmedTag) return;

    const currentTags = formData.product_tags || [];
    if (!currentTags.includes(trimmedTag)) {
      onFormDataChange({
        product_tags: [...currentTags, trimmedTag]
      });
    }
    setTagInput('');
  };

  // Handle removing a tag
  const handleRemoveTag = (tag) => {
    const currentTags = formData.product_tags || [];
    onFormDataChange({
      product_tags: currentTags.filter(t => t !== tag)
    });
  };

  // Handle key press for tag input
  const handleTagInputKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag(tagInput);
    }
  };

  // Handle short description changes
  const handleShortDescriptionChange = (e) => {
    const { name, value } = e.target;
    onFormDataChange({
      [name]: value
    });
  };

  return (
    <div className="inventory-section-border p-6 rounded-lg bg-gradient-to-br from-pink-50/30 to-rose-50/30">
      <h3 className="inventory-section-title mb-6 flex items-center gap-2">
        🧴 Skin & Routine Settings
      </h3>

      {/* Skin Problems Multi-Select - Only for Skincare and Haircare */}
      {shouldShowRoutineType() && (
        <div className="inventory-form-group mb-6">
          <label className="inventory-form-label mb-3">مشاكل البشرة (Skin Problems)</label>
          {loadingSkinProblems ? (
            <p className="text-gray-600 text-sm">جاري تحميل مشاكل البشرة...</p>
          ) : skinProblems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 bg-white border border-gray-200 rounded-lg">
              {skinProblems.map(problem => (
                <label key={problem.id} className="flex items-center gap-2 cursor-pointer p-2 hover:bg-pink-50 rounded transition-colors">
                  <input
                    type="checkbox"
                    checked={(formData.skin_problems || []).includes(problem.id)}
                    onChange={() => toggleSkinProblem(problem.id)}
                    className="inventory-checkbox w-4 h-4"
                  />
                  <span className="text-sm text-gray-700">{problem.name}</span>
                  {problem.emoji && <span className="text-lg">{problem.emoji}</span>}
                </label>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 text-sm">لا توجد مشاكل بشرة متاحة</p>
          )}
        </div>
      )}

      {/* Routine Type Dropdown - Only for Skincare and Haircare */}
      {shouldShowRoutineType() && (
        <div className="inventory-form-group mb-6">
          <label className="inventory-form-label">نوع الروتين (Routine Type)</label>
          <select
            value={formData.routine_type || ''}
            onChange={handleRoutineTypeChange}
            className="inventory-select"
            disabled={isLoading}
          >
            {routineTypes.map(routine => (
              <option key={routine.value} value={routine.value}>
                {routine.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-500 mt-2">اختر ما إذا كان المنتج للروتين الصباحي أو الليلي أو خاص</p>
        </div>
      )}

      {/* Short Descriptions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div className="inventory-form-group">
          <label className="inventory-form-label">وصف قصير (عربي)</label>
          <textarea
            name="short_description"
            value={formData.short_description || ''}
            onChange={handleShortDescriptionChange}
            placeholder="وصف قصير للمنتج باللغة العربية (مثال: يعالج حب الشباب بفعالية)"
            className="inventory-textarea"
            rows="3"
            maxLength="200"
          />
          <p className="text-xs text-gray-500 mt-1">
            {(formData.short_description || '').length} / 200 حرف
          </p>
        </div>

        <div className="inventory-form-group">
          <label className="inventory-form-label">Short Description (English)</label>
          <textarea
            name="short_description_en"
            value={formData.short_description_en || ''}
            onChange={handleShortDescriptionChange}
            placeholder="Short description in English (e.g., Effectively treats acne)"
            className="inventory-textarea"
            rows="3"
            maxLength="200"
          />
          <p className="text-xs text-gray-500 mt-1">
            {(formData.short_description_en || '').length} / 200 characters
          </p>
        </div>
      </div>

      {/* Product Tags */}
      <div className="inventory-form-group">
        <label className="inventory-form-label mb-3">التاجز (Product Tags)</label>
        
        {/* Tag Input */}
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyPress={handleTagInputKeyPress}
            placeholder="أدخل تاج أو اختر من القائمة أدناه..."
            className="inventory-input flex-1"
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={() => handleAddTag(tagInput)}
            className="inventory-button-primary px-4 py-2"
            disabled={isLoading || !tagInput.trim()}
          >
            إضافة
          </button>
        </div>

        {/* Selected Tags */}
        {(formData.product_tags || []).length > 0 && (
          <div className="mb-4 p-3 bg-white border border-pink-200 rounded-lg">
            <p className="text-xs text-gray-600 mb-2">التاجز المختارة:</p>
            <div className="flex flex-wrap gap-2">
              {(formData.product_tags || []).map(tag => (
                <div
                  key={tag}
                  className="flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-pink-400 to-rose-300 text-white text-sm rounded-full"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-pink-100 transition-colors"
                    disabled={isLoading}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Predefined Tags */}
        <div className="p-4 bg-white border border-gray-200 rounded-lg">
          <p className="text-xs text-gray-600 mb-3 font-semibold">التاجز المقترحة:</p>
          <div className="flex flex-wrap gap-2">
            {predefinedTags.map(tag => {
              const isSelected = (formData.product_tags || []).includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    if (isSelected) {
                      handleRemoveTag(tag);
                    } else {
                      handleAddTag(tag);
                    }
                  }}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                    isSelected
                      ? 'bg-pink-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-pink-100'
                  }`}
                  disabled={isLoading}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductSkinRoutineSettings;
