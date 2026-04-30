import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Package, ArrowLeft, Image as ImageIcon, Upload, FileText, CheckCircle, AlertCircle, Info, Tag, ArrowRight } from "lucide-react";
import AuthenticatedNavbar from "../components/AuthenticatedNavbar";
import { supabase } from "../supabaseClient";
import CustomDropdown from "../components/CustomDropdown";

function ProductDonationForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    productName: "",
    category: "",
    description: "",
  });
  const [image, setImage] = useState(null);
  const [imageName, setImageName] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = React.useState(null);
  const [hasPending, setHasPending] = React.useState(false);

  React.useEffect(() => {
    checkExistingPending();
  }, []);

  const checkExistingPending = async () => {
    try {
      const user = localStorage.getItem("currentUser");
      if (!user) return;
      const userData = JSON.parse(user);

      const { data, error } = await supabase
        .from("product_donations")
        .select("id")
        .eq("user_id", userData.id)
        .eq("status", "pending")
        .limit(1);

      if (data && data.length > 0) {
        setHasPending(true);
        setFeedback({ type: "warning", message: "Your donation is already in pending." });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const categories = ["Electronics", "Clothes", "Furniture", "Toys", "Educational Material", "Other"];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImageName(file.name);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setFeedback(null);

    if (!formData.category) {
      setFeedback({ type: "error", message: "Please select a category." });
      setLoading(false);
      return;
    }

    try {
      const user = localStorage.getItem("currentUser");
      if (!user) throw new Error("Please login first.");
      const userData = JSON.parse(user);

      let imageUrl = null;
      if (image) {
        const fileExt = image.name.split(".").pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `products/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("verification-documents")
          .upload(filePath, image);

        if (uploadError) throw uploadError;
        imageUrl = filePath;
      }

      const { error } = await supabase.from("product_donations").insert([
        {
          user_id: userData.id,
          user_name: userData.name,
          user_email: userData.email,
          product_name: formData.productName,
          category: formData.category,
          description: formData.description,
          image_url: imageUrl,
          status: "pending",
        },
      ]);

      if (error) throw error;

      setFeedback({ type: "success", message: "Product donation submitted successfully! Admin will review it soon." });
      setTimeout(() => navigate("/dashboard"), 2000);
    } catch (error) {
      setFeedback({ type: "error", message: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-white text-slate-900 flex flex-col font-poppins overflow-hidden">
      <AuthenticatedNavbar />

      <div className="flex flex-1 overflow-hidden relative">
        {/* Left Panel: Context/Info Sidebar */}
        <aside className="w-[480px] bg-slate-50 border-r border-slate-200 p-16 flex flex-col overflow-y-auto no-scrollbar animate-fade-in shrink-0">
          <button
            onClick={() => navigate("/donate")}
            className="flex items-center gap-2 text-slate-400 hover:text-[#124074] transition-all group mb-12"
          >
            <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
            <span className="text-[10px] font-black uppercase tracking-widest">Back</span>
          </button>

          <div className="mb-10">
            <h2 className="text-4xl font-black tracking-tighter text-slate-900 leading-none">How it <span className="text-slate-300">Works</span></h2>
          </div>

          <div className="space-y-12">
            <div>
              <div className="space-y-10">
                <div className="flex items-start gap-6 group">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 shrink-0 group-hover:bg-[#124074] group-hover:text-white transition-all">
                    <span className="text-base font-black">01</span>
                  </div>
                  <div className="pt-1">
                    <p className="text-lg font-black uppercase tracking-widest text-slate-900 mb-2">Item Details</p>
                    <p className="text-sm text-slate-400 font-medium leading-relaxed">Provide the name, category, and a brief description of the product.</p>
                  </div>
                </div>

                <div className="flex items-start gap-6 group">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 shrink-0 group-hover:bg-[#124074] group-hover:text-white transition-all">
                    <span className="text-base font-black">02</span>
                  </div>
                  <div className="pt-1">
                    <p className="text-lg font-black uppercase tracking-widest text-slate-900 mb-2">Upload Photo</p>
                    <p className="text-sm text-slate-400 font-medium leading-relaxed">Take a clear photo of the item so we can verify its condition.</p>
                  </div>
                </div>

                <div className="flex items-start gap-6 group">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 shrink-0 group-hover:bg-[#124074] group-hover:text-white transition-all">
                    <span className="text-base font-black">03</span>
                  </div>
                  <div className="pt-1">
                    <p className="text-lg font-black uppercase tracking-widest text-slate-900 mb-2">Admin Review</p>
                    <p className="text-sm text-slate-400 font-medium leading-relaxed">Upload your photo and wait for admin review and approval.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Panel: Form Area */}
        <main className="flex-1 relative flex flex-col pt-6 pb-4 px-8 lg:px-12 overflow-hidden bg-slate-50/30">
          <div className="relative">

            <div className="max-w-2xl w-full ml-0 animate-slide-up">
              <h1 className="text-4xl md:text-5xl font-medium tracking-tighter leading-[1.1] text-[#124074] mb-5">
                Product <br />
                <span className="text-[#124074] font-black">Donation</span>
              </h1>

              {feedback && (
                <div className={`mb-6 p-4 rounded-[1.5rem] border flex items-start gap-3 animate-fade-in ${feedback.type === "success" ? "bg-green-50 border-green-100 text-green-800" :
                  feedback.type === "warning" ? "bg-yellow-50 border-yellow-100 text-yellow-800" :
                    "bg-red-50 border-red-100 text-red-800"
                  }`}>
                  <AlertCircle className="w-5 h-5 shrink-0 mt-1" />
                  <span className="font-bold text-base">{feedback.message}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className={`space-y-2 ${hasPending ? 'opacity-50 pointer-events-none select-none' : ''}`}>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-lg font-medium text-slate-900 ml-1">Product Name</label>
                    <div className="relative group">
                      <Tag className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-[#124074] transition-colors" />
                      <input
                        type="text"
                        name="productName"
                        placeholder="What are you donating?"
                        value={formData.productName}
                        onChange={handleChange}
                        required
                        className="w-full bg-white border border-slate-200 rounded-[1rem] py-2.5 pl-14 pr-8 text-sm font-light focus:border-[#124074] transition-all outline-none placeholder:text-slate-200"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-lg font-medium text-slate-900 ml-1">Category</label>
                    <CustomDropdown
                      options={categories.map(cat => ({ value: cat, label: cat }))}
                      value={formData.category}
                      onChange={(val) => setFormData(prev => ({ ...prev, category: val }))}
                      placeholder="Select Category"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-lg font-medium text-slate-900 ml-1">Message</label>
                  <textarea
                    name="description"
                    placeholder="Briefly describe the condition and details of the item..."
                    value={formData.description}
                    onChange={handleChange}
                    rows="4"
                    required
                    className="w-full bg-white border border-slate-200 rounded-[1rem] py-2 px-8 text-sm font-light focus:border-[#124074] transition-all outline-none placeholder:text-slate-200 resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-lg font-medium text-slate-900 ml-1">Upload Product Photo</label>
                  <input
                    type="file"
                    id="image"
                    accept="image/*"
                    onChange={handleImageChange}
                    required
                    className="hidden"
                  />
                  <label htmlFor="image" className="block cursor-pointer group">
                    <div className="flex items-center justify-between bg-white border border-slate-200 rounded-[1rem] p-2.5 hover:border-[#124074] hover:shadow-lg hover:shadow-slate-200/50 transition-all duration-300">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center group-hover:bg-[#124074]/5 transition-colors">
                          {imageName ? (
                            <FileText className="w-5 h-5 text-[#124074]" />
                          ) : (
                            <ImageIcon className="w-5 h-5 text-slate-300 group-hover:text-[#124074]" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{imageName || "Upload Image"}</p>
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">JPG, PNG (Max 10MB)</p>
                        </div>
                      </div>
                      {imageName ? (
                        <CheckCircle className="w-5 h-5 text-emerald-500 animate-fade-in" />
                      ) : (
                        <ArrowRight className="w-5 h-5 text-slate-200 group-hover:text-[#124074] group-hover:translate-x-1 transition-all" />
                      )}
                    </div>
                  </label>
                </div>

                <div className="flex justify-start pt-1 !mt-6">
                  <button
                    type="submit"
                    className={`w-max bg-[#124074] text-white rounded-[1.5rem] py-3.5 px-10 text-base font-light uppercase tracking-widest shadow-2xl shadow-blue-900/20 hover:scale-[1.02] hover:-translate-y-1 active:scale-95 transition-all flex items-center justify-center gap-3 ${loading ? 'opacity-70 pointer-events-none' : ''}`}
                    disabled={loading}
                  >
                    {loading ? (
                      <span className="animate-pulse">Submitting...</span>
                    ) : (
                      <span>Submit Donation</span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default ProductDonationForm;
