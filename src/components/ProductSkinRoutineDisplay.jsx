import React from 'react';

const ProductSkinRoutineDisplay = ({ product }) => {
  if (!product) return null;

  const {
    skin_problems = [],
    routine_type = 'morning',
    product_tags = [],
    short_description = '',
    short_description_en = ''
  } = product;

  // Routine type display
  const routineTypeLabels = {
    morning: '🌅 صباحي',
    night: '🌙 ليلي',
    special: '✨ خاص'
  };

  return (
    <div className="mt-3 space-y-2 text-xs">
      {/* Routine Type */}
      {routine_type && (
        <div className="flex items-center gap-2">
          <span className="text-gray-600">الروتين:</span>
          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded font-semibold">
            {routineTypeLabels[routine_type] || routine_type}
          </span>
        </div>
      )}

      {/* Skin Problems */}
      {skin_problems && skin_problems.length > 0 && (
        <div>
          <span className="text-gray-600">مشاكل:</span>
          <div className="flex flex-wrap gap-1 mt-1">
            {skin_problems.map((problem, idx) => (
              <span
                key={idx}
                className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-medium"
              >
                {problem}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Product Tags */}
      {product_tags && product_tags.length > 0 && (
        <div>
          <span className="text-gray-600">التاجز:</span>
          <div className="flex flex-wrap gap-1 mt-1">
            {product_tags.map((tag, idx) => (
              <span
                key={idx}
                className="px-2 py-1 bg-pink-100 text-pink-700 rounded text-xs font-medium"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Short Descriptions */}
      {(short_description || short_description_en) && (
        <div className="mt-2 p-2 bg-gray-50 rounded border border-gray-200">
          {short_description && (
            <p className="text-gray-700 text-xs mb-1">
              <span className="font-semibold">AR:</span> {short_description}
            </p>
          )}
          {short_description_en && (
            <p className="text-gray-700 text-xs">
              <span className="font-semibold">EN:</span> {short_description_en}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductSkinRoutineDisplay;
