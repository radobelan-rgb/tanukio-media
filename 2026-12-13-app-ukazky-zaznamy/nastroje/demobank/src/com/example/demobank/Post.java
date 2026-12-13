package com.example.demobank;
import android.app.*; import android.os.Bundle; import android.graphics.Color;
public class Post extends Activity {
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    NotificationManager nm = getSystemService(NotificationManager.class);
    nm.createNotificationChannel(new NotificationChannel("pay", "Payments", NotificationManager.IMPORTANCE_HIGH));
    String t = getIntent().getStringExtra("title"), x = getIntent().getStringExtra("text");
    Notification n = new Notification.Builder(this, "pay").setSmallIcon(R.drawable.ic).setColor(Color.rgb(20,70,160))
      .setContentTitle(t).setContentText(x).setStyle(new Notification.BigTextStyle().bigText(x))
      .setCategory(Notification.CATEGORY_STATUS).setAutoCancel(true).build();
    nm.notify((int)(System.currentTimeMillis() % 100000), n);
    finish();
  }
}
