import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Navigate, useNavigate } from "react-router-dom";
import { useLanguage } from "@/hooks/useLanguage";
import { User, Phone, MapPin, Store, Truck, CheckCircle, Clock, ArrowLeft, Upload, FileText, Camera, Stethoscope, Image } from "lucide-react";

const zones = [
  { id: "badrashin", name: "البدرشين" },
  { id: "hawamdia", name: "الحوامدية" },
];

const categories = [
  { id: "grocery", name: "بقالة", icon: "🛒" },
  { id: "restaurant", name: "مطاعم", icon: "🍔" },
  { id: "pharmacy", name: "صيدليات", icon: "💊" },
  { id: "electronics", name: "إلكترونيات", icon: "📱" },
  { id: "clothing", name: "ملابس", icon: "👕" },
  { id: "bakery", name: "مخابز", icon: "🍞" },
  { id: "butcher", name: "جزارة", icon: "🥩" },
  { id: "vegetables", name: "خضار وفاكهة", icon: "🥬" },
  { id: "hardware", name: "حدايد وبويات", icon: "🔧" },
  { id: "plumbing", name: "أدوات سباكة", icon: "🚿" },
  { id: "decor", name: "ديكور ومفروشات", icon: "🪑" },
  { id: "electrical", name: "أدوات كهربائية", icon: "💡" },
  { id: "paint", name: "بويات ودهانات", icon: "🎨" },
];

const OnboardingPage = () => {
  const { user, profile, loading, refreshProfile } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  // Basic info
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [zone, setZone] = useState("badrashin");
  const [nationalId, setNationalId] = useState("");

  // Document uploads (shared)
  const [idFrontFile, setIdFrontFile] = useState<File | null>(null);
  const [idBackFile, setIdBackFile] = useState<File | null>(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  // Merchant specific
  const [storeName, setStoreName] = useState("");
  const [storeDesc, setStoreDesc] = useState("");
  const [storeCategory, setStoreCategory] = useState("");
  const [storeAddress, setStoreAddress] = useState("");
  const [storeFrontFile, setStoreFrontFile] = useState<File | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  // Courier specific
  const [vehicleType, setVehicleType] = useState("");
  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const [criminalRecordFile, setCriminalRecordFile] = useState<File | null>(null);

  // Doctor specific
  const [clinicName, setClinicName] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [clinicAddress, setClinicAddress] = useState("");
  const [clinicPhone, setClinicPhone] = useState("");
  const [clinicType, setClinicType] = useState("doctor");
  const [homeVisitsOnly, setHomeVisitsOnly] = useState(false);
  const [practiceLicenseFile, setPracticeLicenseFile] = useState<File | null>(null);
  const [clinicFrontFile, setClinicFrontFile] = useState<File | null>(null);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setPhone(profile.phone || "");
      setZone((profile as any).zone || "badrashin");
    }
  }, [profile]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;
  if (!user) return <Navigate to="/auth" />;
  if (!profile) return <Navigate to="/auth" />;

  const accountType = profile.account_type || "customer";
  const isApproved = profile.approval_status === "approved";
  const isCompleted = profile.onboarding_completed;

  if (isCompleted && isApproved) return <Navigate to="/home" />;

  const needsApproval = ["merchant", "courier", "doctor", "lab", "craftsman"].includes(accountType);
  // Customer: single step. Others: 1=Basic, 2=Type-specific, 3=Confirm
  const totalSteps = accountType === "customer" ? 1 : 3;

  const uploadFile = async (file: File, folder: string, isPublic = false): Promise<string> => {
    const ext = file.name.split(".").pop();
    const path = `${user.id}/${folder}_${Date.now()}.${ext}`;
    const bucket = isPublic ? "product-images" : "documents";
    const { error } = await supabase.storage.from(bucket).upload(path, file);
    if (error) throw error;
    if (isPublic) {
      const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(path);
      return urlData.publicUrl;
    }
    return path;
  };

  // Customer: single step - save and complete immediately
  const handleCustomerComplete = async () => {
    if (!fullName.trim() || !phone.trim()) { toast.error("يرجى ملء جميع البيانات"); return; }
    if (phone.replace(/\D/g, "").length < 11) { toast.error("رقم الهاتف يجب أن يكون 11 رقم على الأقل"); return; }
    setSaving(true);
    try {
      await supabase.from("profiles").update({
        full_name: fullName, phone, zone,
        onboarding_completed: true,
        approval_status: "approved",
      }).eq("user_id", user.id);
      await refreshProfile();
      toast.success("مرحباً بك! حسابك جاهز");
      navigate("/home");
    } catch (err: any) { toast.error(err.message); } finally { setSaving(false); }
  };

  const handleSaveBasic = async () => {
    if (!fullName.trim() || !phone.trim()) { toast.error("يرجى ملء جميع البيانات"); return; }
    if (phone.replace(/\D/g, "").length < 11) { toast.error("رقم الهاتف يجب أن يكون 11 رقم على الأقل"); return; }
    if (!nationalId.trim()) { toast.error("الرقم القومي مطلوب"); return; }
    setSaving(true);
    try {
      await supabase.from("profiles").update({ full_name: fullName, phone, zone, national_id: nationalId } as any).eq("user_id", user.id);
      await refreshProfile();
      setStep(2);
    } catch (err: any) { toast.error(err.message); } finally { setSaving(false); }
  };

  const handleSaveMerchantDetails = async () => {
    if (!storeName.trim() || !storeCategory || !storeAddress.trim()) { toast.error("يرجى ملء بيانات المتجر"); return; }
    if (!idFrontFile) { toast.error("يرجى رفع صورة بطاقة الهوية (الوجه الأمامي)"); return; }
    if (!storeFrontFile) { toast.error("يرجى رفع صورة من أمام المتجر أو سكرين شوت من صفحتك"); return; }

    setSaving(true);
    setUploadingDoc(true);
    try {
      const idFrontUrl = await uploadFile(idFrontFile, "id_front");
      const idBackUrl = idBackFile ? await uploadFile(idBackFile, "id_back") : null;
      const storeFrontUrl = await uploadFile(storeFrontFile, "store_front", true);
      const logoUrl = logoFile ? await uploadFile(logoFile, "logo", true) : null;

      await supabase.from("merchant_profiles").update({
        store_name: storeName,
        store_description: storeDesc,
        category: storeCategory,
        address: storeAddress,
        id_front_url: idFrontUrl,
        store_front_url: storeFrontUrl,
        ...(logoUrl && { logo_url: logoUrl }),
      } as any).eq("user_id", user.id);

      setStep(3);
    } catch (err: any) { toast.error(err.message); } finally { setSaving(false); setUploadingDoc(false); }
  };

  const handleSaveCourierDetails = async () => {
    if (!vehicleType) { toast.error("اختر نوع المركبة"); return; }
    if (!idFrontFile) { toast.error("يرجى رفع صورة بطاقة الهوية"); return; }
    if (!licenseFile) { toast.error("يرجى رفع صورة رخصة المركبة"); return; }
    if (!criminalRecordFile) { toast.error("يرجى رفع الفيش والتشبيه"); return; }

    setSaving(true);
    setUploadingDoc(true);
    try {
      const idFrontUrl = await uploadFile(idFrontFile, "id_front");
      const idBackUrl = idBackFile ? await uploadFile(idBackFile, "id_back") : null;
      const licenseUrl = await uploadFile(licenseFile, "license");
      const criminalUrl = await uploadFile(criminalRecordFile, "criminal_record");

      await supabase.from("courier_profiles").update({
        vehicle_type: vehicleType,
        id_front_url: idFrontUrl,
        ...(idBackUrl && { id_back_url: idBackUrl }),
        license_url: licenseUrl,
        criminal_record_url: criminalUrl,
      }).eq("user_id", user.id);

      setStep(3);
    } catch (err: any) { toast.error(err.message); } finally { setSaving(false); setUploadingDoc(false); }
  };

  const handleSaveDoctorDetails = async () => {
    if (!clinicName.trim()) { toast.error("يرجى إدخال اسم العيادة أو اسمك"); return; }
    if (!idFrontFile) { toast.error("يرجى رفع صورة بطاقة الهوية"); return; }
    if (homeVisitsOnly && !practiceLicenseFile) { toast.error("يرجى رفع رخصة مزاولة المهنة للزيارات المنزلية"); return; }
    if (!homeVisitsOnly && !clinicFrontFile) { toast.error("يرجى رفع صورة من أمام العيادة / المعمل"); return; }

    setSaving(true);
    setUploadingDoc(true);
    try {
      const idFrontUrl = await uploadFile(idFrontFile, "id_front");
      const clinicFrontUrl = clinicFrontFile ? await uploadFile(clinicFrontFile, "clinic_front") : null;
      const licenseUrl = practiceLicenseFile ? await uploadFile(practiceLicenseFile, "practice_license") : null;

      const type = accountType === "lab" ? "lab" : (homeVisitsOnly ? "home_visit_only" : "doctor");
      await supabase.from("clinics").insert({
        user_id: user.id,
        name: clinicName,
        specialty: specialty || null,
        address: homeVisitsOnly ? null : clinicAddress,
        phone: clinicPhone || null,
        type,
        home_visits_enabled: homeVisitsOnly,
        license_url: licenseUrl,
        logo_url: clinicFrontUrl,
        status: "pending",
      } as any);

      setStep(3);
    } catch (err: any) { toast.error(err.message); } finally { setSaving(false); setUploadingDoc(false); }
  };

  const handleCompleteOnboarding = async () => {
    setSaving(true);
    try {
      await supabase.from("profiles").update({
        onboarding_completed: true,
        approval_status: needsApproval ? "pending" : "approved",
      }).eq("user_id", user.id);

      if (needsApproval) {
        await supabase.functions.invoke("send-notification", {
          body: { type: "new_registration_request", data: { user_id: user.id, name: fullName, account_type: accountType } },
        });
      }

      await refreshProfile();
      if (!needsApproval) {
        toast.success("مرحباً بك! حسابك جاهز");
        navigate("/home");
      }
    } catch (err: any) { toast.error(err.message); } finally { setSaving(false); }
  };

  // Pending approval screen
  if (isCompleted && !isApproved) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="w-full max-w-md text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-accent/20 flex items-center justify-center mx-auto">
            <Clock className="w-10 h-10 text-accent" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">في انتظار الموافقة</h1>
          <p className="text-muted-foreground">تم استلام طلبك بنجاح! سيتم مراجعته من قبل الإدارة والرد عليك قريباً.</p>
          <p className="text-xs text-muted-foreground">التسجيل مجاني — لن يُطلب منك أي رسوم حتى بدء العمل.</p>
          <Button onClick={async () => { await supabase.auth.signOut(); navigate("/auth"); }} variant="outline" className="rounded-xl">تسجيل خروج</Button>
        </div>
      </div>
    );
  }

  const FileUploadBox = ({ file, onSelect, label, required = false }: { file: File | null; onSelect: (f: File) => void; label: string; required?: boolean }) => (
    <div className="space-y-1">
      <Label>{label} {required && <span className="text-destructive">*</span>}</Label>
      <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-primary/50 transition-colors bg-muted/30">
        {file ? (
          <div className="text-center">
            <CheckCircle className="w-5 h-5 text-green-500 mx-auto mb-1" />
            <p className="text-xs text-foreground font-medium truncate max-w-[200px]">{file.name}</p>
          </div>
        ) : (
          <div className="text-center">
            <Camera className="w-5 h-5 text-muted-foreground mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">اضغط لرفع صورة</p>
          </div>
        )}
        <input type="file" accept="image/*,.pdf" className="hidden" onChange={e => e.target.files?.[0] && onSelect(e.target.files[0])} />
      </label>
    </div>
  );

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="w-full max-w-lg mx-auto space-y-6 py-8">
        {/* Progress */}
        <div className="flex items-center gap-2">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div key={i} className={`h-2 flex-1 rounded-full transition-colors ${i < step ? "bg-primary" : "bg-muted"}`} />
          ))}
        </div>

        <div className="text-center space-y-1">
          <h1 className="text-xl font-bold text-foreground">
            {accountType === "customer" && "أكمل بياناتك"}
            {accountType !== "customer" && step === 1 && "البيانات الأساسية"}
            {step === 2 && accountType === "merchant" && "بيانات المتجر والمستندات"}
            {step === 2 && accountType === "courier" && "بيانات التوصيل والمستندات"}
            {step === 2 && (accountType === "doctor" || accountType === "lab") && "بيانات العيادة / المعمل"}
            {step === 2 && accountType === "craftsman" && "بيانات الحرفي"}
            {step === 3 && "مراجعة وتأكيد الطلب"}
          </h1>
          {accountType !== "customer" && <p className="text-sm text-muted-foreground">الخطوة {step} من {totalSteps}</p>}
        </div>

        <div className="bg-card p-6 rounded-2xl border border-border space-y-4">
          {/* Customer: Single screen */}
          {accountType === "customer" && (
            <>
              <div className="space-y-2">
                <Label>الاسم الكامل *</Label>
                <div className="relative">
                  <User className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={fullName} onChange={e => setFullName(e.target.value)} className="pr-10" placeholder="الاسم الكامل" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>رقم التليفون *</Label>
                <div className="relative">
                  <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={phone} onChange={e => setPhone(e.target.value)} className="pr-10" placeholder="01xxxxxxxxx" dir="ltr" required />
                </div>
                <p className="text-xs text-muted-foreground">يجب أن يكون 11 رقم على الأقل</p>
              </div>
              <div className="space-y-2">
                <Label>المنطقة</Label>
                <select value={zone} onChange={e => setZone(e.target.value)} className="w-full h-10 px-4 rounded-md border border-input bg-background text-foreground text-sm">
                  {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
                </select>
              </div>
              <Button onClick={handleCustomerComplete} className="w-full h-11 rounded-xl bg-gradient-teal text-primary-foreground font-semibold" disabled={saving}>
                {saving ? "جاري التسجيل..." : "إنهاء التسجيل"}
              </Button>
            </>
          )}

          {/* Step 1: Basic Info (non-customer) */}
          {step === 1 && accountType !== "customer" && (
            <>
              <div className="space-y-2">
                <Label>الاسم الكامل *</Label>
                <div className="relative">
                  <User className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={fullName} onChange={e => setFullName(e.target.value)} className="pr-10" placeholder="الاسم الكامل" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>رقم التليفون *</Label>
                <div className="relative">
                  <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={phone} onChange={e => setPhone(e.target.value)} className="pr-10" placeholder="01xxxxxxxxx" dir="ltr" required />
                </div>
                <p className="text-xs text-muted-foreground">يجب أن يكون 11 رقم على الأقل</p>
              </div>
              <div className="space-y-2">
                <Label>المنطقة</Label>
                <select value={zone} onChange={e => setZone(e.target.value)} className="w-full h-10 px-4 rounded-md border border-input bg-background text-foreground text-sm">
                  {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label>رقم البطاقة (الرقم القومي) *</Label>
                <Input value={nationalId} onChange={e => setNationalId(e.target.value)} placeholder="29xxxxxxxxxx" dir="ltr" required />
              </div>
              <Button onClick={handleSaveBasic} className="w-full h-11 rounded-xl bg-gradient-teal text-primary-foreground font-semibold" disabled={saving}>
                {saving ? "جاري الحفظ..." : "التالي"}
              </Button>
            </>
          )}

          {/* Step 2: Merchant */}
          {step === 2 && accountType === "merchant" && (
            <>
              <div className="space-y-2">
                <Label>اسم المتجر *</Label>
                <div className="relative">
                  <Store className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={storeName} onChange={e => setStoreName(e.target.value)} className="pr-10" placeholder="اسم متجرك" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>وصف المتجر</Label>
                <Input value={storeDesc} onChange={e => setStoreDesc(e.target.value)} placeholder="وصف قصير لمتجرك" />
              </div>
              <div className="space-y-2">
                <Label>التصنيف *</Label>
                <select value={storeCategory} onChange={e => setStoreCategory(e.target.value)} className="w-full h-10 px-4 rounded-md border border-input bg-background text-foreground text-sm">
                  <option value="">اختر التصنيف</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label>العنوان *</Label>
                <Input value={storeAddress} onChange={e => setStoreAddress(e.target.value)} placeholder="عنوان المتجر بالتفصيل" required />
              </div>

              <div className="border-t border-border pt-4 space-y-3">
                <h3 className="font-bold text-foreground text-sm">📎 المستندات المطلوبة</h3>
                <FileUploadBox file={idFrontFile} onSelect={setIdFrontFile} label="صورة بطاقة الرقم القومي (الوجه الأمامي)" required />
                <FileUploadBox file={idBackFile} onSelect={setIdBackFile} label="صورة البطاقة (الوجه الخلفي)" />
                <FileUploadBox file={storeFrontFile} onSelect={setStoreFrontFile} label="صورة من أمام المتجر أو سكرين شوت من صفحتك" required />
                <FileUploadBox file={logoFile} onSelect={setLogoFile} label="لوجو المتجر (اختياري)" />
              </div>

              <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-xl p-3 text-xs text-green-700 dark:text-green-300">
                ✅ التسجيل مجاني — لا يُطلب أي رسوم حتى وصول أول طلب.
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1 h-11 rounded-xl"><ArrowLeft className="w-4 h-4 ml-1" /> رجوع</Button>
                <Button onClick={handleSaveMerchantDetails} className="flex-1 h-11 rounded-xl bg-gradient-teal text-primary-foreground font-semibold" disabled={saving || uploadingDoc}>
                  {uploadingDoc ? "جاري رفع المستندات..." : saving ? "جاري الحفظ..." : "التالي"}
                </Button>
              </div>
            </>
          )}

          {/* Step 2: Courier */}
          {step === 2 && accountType === "courier" && (
            <>
              <div className="space-y-2">
                <Label>نوع المركبة *</Label>
                <select value={vehicleType} onChange={e => setVehicleType(e.target.value)} className="w-full h-10 px-4 rounded-md border border-input bg-background text-foreground text-sm">
                  <option value="">اختر نوع المركبة</option>
                  <option value="motorcycle">موتوسيكل</option>
                  <option value="bicycle">عجلة</option>
                  <option value="car">سيارة</option>
                  <option value="walk">مشي</option>
                </select>
              </div>

              <div className="border-t border-border pt-4 space-y-3">
                <h3 className="font-bold text-foreground text-sm">📎 المستندات المطلوبة</h3>
                <FileUploadBox file={idFrontFile} onSelect={setIdFrontFile} label="صورة بطاقة الرقم القومي (الوجه الأمامي)" required />
                <FileUploadBox file={idBackFile} onSelect={setIdBackFile} label="صورة البطاقة (الوجه الخلفي)" />
                <FileUploadBox file={licenseFile} onSelect={setLicenseFile} label="صورة رخصة المركبة (الموتوسيكل / السيارة)" required />
                <FileUploadBox file={criminalRecordFile} onSelect={setCriminalRecordFile} label="صحيفة المعلومات الجنائية (الفيش والتشبيه)" required />
              </div>

              <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-xl p-3 text-xs text-green-700 dark:text-green-300">
                ✅ التسجيل مجاني — العمولة فقط عند توصيل الطلبات.
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1 h-11 rounded-xl"><ArrowLeft className="w-4 h-4 ml-1" /> رجوع</Button>
                <Button onClick={handleSaveCourierDetails} className="flex-1 h-11 rounded-xl bg-gradient-teal text-primary-foreground font-semibold" disabled={saving || uploadingDoc}>
                  {uploadingDoc ? "جاري رفع المستندات..." : saving ? "جاري الحفظ..." : "التالي"}
                </Button>
              </div>
            </>
          )}

          {/* Step 2: Doctor / Lab */}
          {step === 2 && (accountType === "doctor" || accountType === "lab") && (
            <>
              <div className="space-y-2">
                <Label>{accountType === "lab" ? "اسم المعمل" : "اسم العيادة / الطبيب"} *</Label>
                <div className="relative">
                  <Stethoscope className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={clinicName} onChange={e => setClinicName(e.target.value)} className="pr-10" placeholder={accountType === "lab" ? "معمل..." : "عيادة د...."} required />
                </div>
              </div>
              {accountType === "doctor" && (
                <div className="space-y-2">
                  <Label>التخصص</Label>
                  <Input value={specialty} onChange={e => setSpecialty(e.target.value)} placeholder="باطنة، أطفال، عيون..." />
                </div>
              )}

              {accountType === "doctor" && (
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="homeVisitsOnly" checked={homeVisitsOnly} onChange={e => setHomeVisitsOnly(e.target.checked)} className="w-4 h-4" />
                  <label htmlFor="homeVisitsOnly" className="text-sm text-foreground">ليس لدي عيادة — أسجل للزيارات المنزلية فقط</label>
                </div>
              )}

              {!homeVisitsOnly && (
                <>
                  <div className="space-y-2">
                    <Label>العنوان *</Label>
                    <Input value={clinicAddress} onChange={e => setClinicAddress(e.target.value)} placeholder="عنوان العيادة / المعمل" required />
                  </div>
                  <div className="space-y-2">
                    <Label>رقم الهاتف</Label>
                    <Input value={clinicPhone} onChange={e => setClinicPhone(e.target.value)} placeholder="01xxxxxxxxx" dir="ltr" />
                  </div>
                </>
              )}

              <div className="border-t border-border pt-4 space-y-3">
                <h3 className="font-bold text-foreground text-sm">📎 المستندات المطلوبة</h3>
                <FileUploadBox file={idFrontFile} onSelect={setIdFrontFile} label="صورة بطاقة الرقم القومي" required />
                {homeVisitsOnly ? (
                  <FileUploadBox file={practiceLicenseFile} onSelect={setPracticeLicenseFile} label="رخصة مزاولة المهنة" required />
                ) : (
                  <FileUploadBox file={clinicFrontFile} onSelect={setClinicFrontFile} label={accountType === "lab" ? "صورة من أمام المعمل" : "صورة من أمام العيادة"} required />
                )}
              </div>

              <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-xl p-3 text-xs text-green-700 dark:text-green-300">
                ✅ التسجيل مجاني — الاشتراك الشهري (500 ج.م) يبدأ بعد الموافقة.
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1 h-11 rounded-xl"><ArrowLeft className="w-4 h-4 ml-1" /> رجوع</Button>
                <Button onClick={handleSaveDoctorDetails} className="flex-1 h-11 rounded-xl bg-gradient-teal text-primary-foreground font-semibold" disabled={saving || uploadingDoc}>
                  {uploadingDoc ? "جاري رفع المستندات..." : saving ? "جاري الحفظ..." : "التالي"}
                </Button>
              </div>
            </>
          )}

          {/* Step 2: Craftsman */}
          {step === 2 && accountType === "craftsman" && (
            <>
              <div className="border-t border-border pt-4 space-y-3">
                <h3 className="font-bold text-foreground text-sm">📎 المستندات المطلوبة</h3>
                <FileUploadBox file={idFrontFile} onSelect={setIdFrontFile} label="صورة بطاقة الرقم القومي" required />
              </div>
              <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-xl p-3 text-xs text-green-700 dark:text-green-300">
                ✅ التسجيل مجاني — العمولة فقط عند استقبال طلب عمل (20 ج.م).
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1 h-11 rounded-xl"><ArrowLeft className="w-4 h-4 ml-1" /> رجوع</Button>
                <Button onClick={async () => {
                  if (!idFrontFile) { toast.error("يرجى رفع صورة بطاقة الهوية"); return; }
                  setSaving(true);
                  setUploadingDoc(true);
                  try {
                    await uploadFile(idFrontFile, "id_front");
                    setStep(3);
                  } catch (err: any) { toast.error(err.message); } finally { setSaving(false); setUploadingDoc(false); }
                }} className="flex-1 h-11 rounded-xl bg-gradient-teal text-primary-foreground font-semibold" disabled={saving || uploadingDoc}>
                  {uploadingDoc ? "جاري الرفع..." : "التالي"}
                </Button>
              </div>
            </>
          )}

          {/* Step 3: Confirm for non-customer */}
          {step === 3 && accountType !== "customer" && (
            <>
              <div className="text-center space-y-3">
                <CheckCircle className="w-12 h-12 text-primary mx-auto" />
                <h2 className="text-lg font-bold text-foreground">مراجعة وتأكيد</h2>
                <div className="text-right space-y-2 bg-muted rounded-xl p-4 text-sm">
                  <p><strong>الاسم:</strong> {fullName}</p>
                  <p><strong>التليفون:</strong> {phone}</p>
                  <p><strong>المنطقة:</strong> {zones.find(z => z.id === zone)?.name}</p>
                  {accountType === "merchant" && <p><strong>المتجر:</strong> {storeName}</p>}
                  {accountType === "courier" && <p><strong>المركبة:</strong> {vehicleType}</p>}
                  {(accountType === "doctor" || accountType === "lab") && <p><strong>العيادة/المعمل:</strong> {clinicName}</p>}
                  <p><strong>المستندات:</strong> ✅ تم رفعها</p>
                </div>
                <p className="text-xs text-muted-foreground">بعد الإرسال، سيتم مراجعة طلبك من قبل الإدارة للموافقة عليه. التسجيل مجاني بالكامل.</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(2)} className="flex-1 h-11 rounded-xl">رجوع</Button>
                <Button onClick={handleCompleteOnboarding} className="flex-1 h-11 rounded-xl bg-gradient-teal text-primary-foreground font-semibold" disabled={saving}>
                  {saving ? "جاري الإرسال..." : "إرسال الطلب"}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
