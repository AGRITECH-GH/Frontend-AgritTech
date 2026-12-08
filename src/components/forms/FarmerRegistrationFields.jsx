import { motion } from "framer-motion";
import { transition } from "@/motionConfig";
import { DOCUMENT_ACCEPT } from "@/lib/signUpForm";

export const FarmerRegistrationFields = ({ form, errors, onFieldChange, regions }) => {
  return (
    <motion.div
      key="farmerFields"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={transition}
    >
      <motion.div className="mb-4 mt-4">
        <label htmlFor="farmer-region" className="block text-sm text-gray-700 mb-1.5">Region</label>
        <select
          id="farmer-region"
          value={form.assignedRegion}
          onChange={(e) => onFieldChange("assignedRegion", e.target.value)}
          className={[
            "w-full rounded-xl border bg-white px-4 py-2.5 text-sm outline-none transition-colors",
            errors.assignedRegion
              ? "border-red-400 focus:border-red-500"
              : "border-gray-200 focus:border-green-400",
          ].join(" ")}
        >
          <option value="">Select your region</option>
          {regions?.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        {errors.assignedRegion && (
          <p role="alert" className="text-xs text-red-500 mt-1">{errors.assignedRegion}</p>
        )}
      </motion.div>

      <p className="text-xs text-gray-500 mb-3">
        Upload each document as a JPG, PNG, WEBP or PDF, up to 10 MB.
      </p>

      <motion.div className="mb-4">
        <label htmlFor="farmer-national-id" className="block text-sm text-gray-700 mb-1.5">
          National ID Image
        </label>
        <input
          id="farmer-national-id"
          type="file"
          accept={DOCUMENT_ACCEPT}
          onChange={(e) => onFieldChange("nationalIdImage", e.target.files?.[0] || null)}
          className={[
            "w-full rounded-xl border bg-white px-4 py-2.5 text-sm outline-none transition-colors",
            errors.nationalIdImage
              ? "border-red-400 focus:border-red-500"
              : "border-gray-200 focus:border-green-400",
          ].join(" ")}
        />
        {form.nationalIdImage && !errors.nationalIdImage && (
          <p className="text-xs text-green-600 mt-1">
            ✓ {form.nationalIdImage.name}
          </p>
        )}
        {errors.nationalIdImage && (
          <p role="alert" className="text-xs text-red-500 mt-1">
            {errors.nationalIdImage}
          </p>
        )}
      </motion.div>

      <motion.div className="mb-4">
        <label htmlFor="farmer-farm-registration" className="block text-sm text-gray-700 mb-1.5">
          Farm Registration Image
        </label>
        <input
          id="farmer-farm-registration"
          type="file"
          accept={DOCUMENT_ACCEPT}
          onChange={(e) => onFieldChange("farmRegistrationImage", e.target.files?.[0] || null)}
          className={[
            "w-full rounded-xl border bg-white px-4 py-2.5 text-sm outline-none transition-colors",
            errors.farmRegistrationImage
              ? "border-red-400 focus:border-red-500"
              : "border-gray-200 focus:border-green-400",
          ].join(" ")}
        />
        {form.farmRegistrationImage && !errors.farmRegistrationImage && (
          <p className="text-xs text-green-600 mt-1">
            ✓ {form.farmRegistrationImage.name}
          </p>
        )}
        {errors.farmRegistrationImage && (
          <p role="alert" className="text-xs text-red-500 mt-1">
            {errors.farmRegistrationImage}
          </p>
        )}
      </motion.div>

      <motion.div className="mb-2">
        <label htmlFor="farmer-business-cert" className="block text-sm text-gray-700 mb-1.5">
          Business Certificate Image
        </label>
        <input
          id="farmer-business-cert"
          type="file"
          accept={DOCUMENT_ACCEPT}
          onChange={(e) => onFieldChange("businessCertificateImage", e.target.files?.[0] || null)}
          className={[
            "w-full rounded-xl border bg-white px-4 py-2.5 text-sm outline-none transition-colors",
            errors.businessCertificateImage
              ? "border-red-400 focus:border-red-500"
              : "border-gray-200 focus:border-green-400",
          ].join(" ")}
        />
        {form.businessCertificateImage && !errors.businessCertificateImage && (
          <p className="text-xs text-green-600 mt-1">
            ✓ {form.businessCertificateImage.name}
          </p>
        )}
        {errors.businessCertificateImage && (
          <p role="alert" className="text-xs text-red-500 mt-1">
            {errors.businessCertificateImage}
          </p>
        )}
      </motion.div>
    </motion.div>
  );
};
