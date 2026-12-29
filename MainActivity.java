package ir.ead.mathsolve;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.print.*;
import android.webkit.*;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle state) {
        registerPlugin(Report.class);
        super.onCreate(state);
    }

    @CapacitorPlugin(name="Report")
    public static class Report extends Plugin {
        private WebView preview;
        @PluginMethod public void save(PluginCall call) {
            String ext=call.getString("format", "txt");
            String name=call.getString("name", "MathSolve");
            if (ext.equals("pdf")) {
                getActivity().runOnUiThread(() -> {
                    try {
                        WebView view=new WebView(getActivity());
                        preview=view;
                        view.getSettings().setBlockNetworkLoads(true);
                        view.getSettings().setAllowFileAccess(false);
                        view.getSettings().setAllowContentAccess(false);
                        view.getSettings().setJavaScriptEnabled(true);
                        view.setWebViewClient(new WebViewClient(){
                            @Override public void onPageFinished(WebView v,String url){
                                v.evaluateJavascript("document.body.style.padding='0';document.body.style.width='176mm';fit()", ignored -> {
                                    try {
                                        PrintManager pm=(PrintManager)getActivity().getSystemService(Activity.PRINT_SERVICE);
                                        pm.print(name,v.createPrintDocumentAdapter(name),new PrintAttributes.Builder()
                                            .setMediaSize(PrintAttributes.MediaSize.ISO_A4).setMinMargins(PrintAttributes.Margins.NO_MARGINS).build());
                                        call.resolve();
                                    } catch(Exception e){call.reject(e.toString());}
                                });
                            }
                        });
                        view.loadDataWithBaseURL(null,call.getString("content"),"text/html","UTF-8",null);
                    } catch(Exception e){call.reject(e.toString());}
                });
                return;
            }
            Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType(ext.equals("html")?"text/html":"text/plain").putExtra(Intent.EXTRA_TITLE,name+"."+ext);
            startActivityForResult(call,intent,"writeFile");
        }
        @ActivityCallback private void writeFile(PluginCall call,ActivityResult result){
            if(call==null)return;
            if(result.getResultCode()!=Activity.RESULT_OK){call.resolve();return;}
            try(OutputStream out=getContext().getContentResolver().openOutputStream(result.getData().getData(),"wt")){
                out.write(call.getString("content").getBytes(StandardCharsets.UTF_8));
            }catch(Exception e){call.reject(e.toString());return;}
            JSObject done=new JSObject();done.put("saved",true);call.resolve(done);
        }
    }
}
