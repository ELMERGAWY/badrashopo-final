import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { type, data } = await req.json();

    switch (type) {
      case "new_merchant_request":
      case "new_courier_request": {
        // Notify all admins
        const { data: admins } = await supabase
          .from("user_roles")
          .select("user_id")
          .eq("role", "admin");

        if (admins) {
          const notifications = admins.map((admin: any) => ({
            user_id: admin.user_id,
            title: type === "new_merchant_request" ? "طلب تاجر جديد" : "طلب مندوب جديد",
            body: `${data.name} قدّم طلب تسجيل كـ${type === "new_merchant_request" ? "تاجر" : "مندوب"}`,
            type: "admin_alert",
            metadata: { request_user_id: data.user_id },
          }));
          await supabase.from("notifications").insert(notifications);
        }
        break;
      }

      case "account_approved": {
        await supabase.from("notifications").insert({
          user_id: data.user_id,
          title: "تم قبول طلبك! 🎉",
          body: "مبروك! تم الموافقة على حسابك. يمكنك الآن استخدام المنصة.",
          type: "approval",
        });
        break;
      }

      case "account_rejected": {
        await supabase.from("notifications").insert({
          user_id: data.user_id,
          title: "تم رفض الطلب",
          body: "للأسف تم رفض طلبك. تواصل مع الإدارة لمزيد من التفاصيل.",
          type: "approval",
        });
        break;
      }

      case "new_order": {
        // Notify merchant
        await supabase.from("notifications").insert({
          user_id: data.merchant_id,
          title: "طلب جديد! 🛒",
          body: `لديك طلب جديد #${data.order_number} بقيمة ${data.total} ج.م`,
          type: "order",
          metadata: { order_id: data.order_id },
        });
        break;
      }

      case "order_assigned_courier": {
        await supabase.from("notifications").insert({
          user_id: data.courier_id,
          title: "طلب توصيل جديد! 🚀",
          body: `تم تعيينك لتوصيل طلب #${data.order_number}`,
          type: "delivery",
          metadata: { order_id: data.order_id },
        });
        break;
      }

      case "order_delivered": {
        await supabase.from("notifications").insert({
          user_id: data.customer_id,
          title: "تم التوصيل! ✅",
          body: `طلبك #${data.order_number} تم توصيله بنجاح.`,
          type: "order",
          metadata: { order_id: data.order_id },
        });
        break;
      }

      case "topup_approved": {
        await supabase.from("notifications").insert({
          user_id: data.user_id,
          title: "تم شحن محفظتك! 💰",
          body: `تم إضافة ${data.amount} نقطة لمحفظتك.`,
          type: "wallet",
        });
        break;
      }

      default:
        return new Response(JSON.stringify({ error: "Unknown type" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
