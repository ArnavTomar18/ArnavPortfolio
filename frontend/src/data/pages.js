// Case studies and build notes. Blocks: a string is a paragraph, { list } a list, { flow } a diagram, { table } rows.
export const pages = [
  {
    path: '/work/kynetik', kind: 'Case study', title: 'Kynetik: an offline-first fitness tracker',
    summary: 'A native Android app that saves workouts on the phone first and syncs them later.',
    sections: [
      ['Problem', ['Runs, gym sets and home workouts usually live in separate apps. Workouts also happen where the network is weak, so saving one cannot depend on a connection.']],
      ['Architecture', [{ flow: ['Android app', 'Room', 'WorkManager', 'Spring Boot API', 'PostgreSQL'] },
        { list: ['Screens read from the on-device Room database first.', 'WorkManager uploads pending records and retries failures.', 'The backend verifies the Google ID token, then issues short-lived access tokens and rotating refresh tokens, stored hashed.', 'Every API request is scoped to the signed-in account.', 'Pose Coach runs CameraX and MediaPipe on the phone; video is not uploaded.'] }]],
      ['Key trade-off', ['Saving locally first makes logging work offline, but “saved on this phone” is no longer the same as “synced”. The app has to treat pending records as a real state, merge local changes without overwriting them, and accept that Android battery rules can delay background sync.']],
      ['Where it stands', ['Version 0.1.0 is published on Uptodown. It covers run, walk and cycling tracking, a gym log, home workouts with Pose Coach, and Day, Week, Month and Lifetime analytics.']],
    ],
    links: [['Download the app', 'https://kynetik.en.uptodown.com/android'], ['Product site', 'https://arnavtomar18.github.io/Kynetik']],
  },
  {
    path: '/work/sentiment-intelligence-engine', kind: 'Case study', title: 'Sentiment Intelligence Engine',
    summary: 'Text classification and recommendation across five domains behind one API.',
    sections: [
      ['Problem', ['News, hotel, fashion, app and streaming text each need their own labels and models. The goal was one place to run and compare them.']],
      ['Architecture', [{ flow: ['React app', 'FastAPI', 'TF-IDF', 'Domain model'] },
        { list: ['Text is turned into TF-IDF features.', 'Logistic Regression, SVM, XGBoost and LightGBM are trained and compared per task.', 'Separate endpoints serve each domain, with model comparison and batch analysis.'] }]],
      ['Key trade-off', ['TF-IDF with classical models is small and fast to serve, which suits a lightweight deployment. The cost is that it mostly sees words and short phrases, so it can miss sarcasm and context.']],
      ['Results', ['Best accuracy per task, from the project’s saved evaluation report:',
        { table: [['Task', 'Model', 'Accuracy'], ['Fake news detection', 'XGBoost', '84.4%'], ['App recommendation', 'SVM', '87.6%'], ['Fashion sentiment', 'Logistic Regression', '89.1%'], ['Hotel sentiment', 'Logistic Regression', '97.4%'], ['Genre recommender', 'Logistic Regression', '79.7%']] },
        'These are scores on held-out splits of the project datasets, not a measure of performance on new real-world text.']],
    ],
    links: [['Live demo', 'https://sentiment-intelligence-engine.vercel.app'], ['Source code', 'https://github.com/arnavtomar18/Sentiment-Intelligence-Engine']],
  },
  {
    path: '/notes/offline-first-sync', kind: 'Build note', title: 'Saved is not the same as synced',
    summary: 'What offline-first meant while building Kynetik.',
    sections: [
      ['The rule', ['When you finish a workout, it is written to the phone first. The network comes later. A weak signal should never cost someone a run they just finished.']],
      ['What that requires', [{ list: ['A local database (Room) that the screens treat as their source.', 'A background job (WorkManager) that uploads pending records and retries.', 'Merging that does not silently overwrite changes still waiting on the phone.', 'Honest wording in the app, because background work can be delayed by Android.'] }]],
      ['Takeaway', ['Offline support is mostly about states. Once “pending” is a state you design for, failures stop being special cases.']],
    ],
  },
  {
    path: '/notes/comparing-models', kind: 'Build note', title: 'The highest score is not the whole story',
    summary: 'Reading model comparisons from the Sentiment Intelligence Engine.',
    sections: [
      ['Simple models held up', ['Logistic Regression gave the best saved score for both fashion and hotel sentiment, ahead of XGBoost and LightGBM. A baseline is worth training properly before reaching for something heavier.']],
      ['Very high scores need a second look', ['Some tasks score above 98%. A number like that can mean the task is easy, or that the label can be read almost directly from the input. It is a reason to check the data before quoting the result.']],
      ['Takeaway', ['Report accuracy per task with F1 next to it. One headline number across different problems hides the weak ones.']],
    ],
  },
];
