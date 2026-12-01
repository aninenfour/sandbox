// Hotcoin 9th Anniversary UGC video challenge: builds the submission Google Form in your Drive.
// How to use: open https://script.google.com, New project, paste this file, press Run (createHotcoin9Form), allow access.
// The form link prints in the Execution log. Then in the form editor:
//   1. Add the video upload question (Apps Script cannot create upload questions): click + after question 4,
//      choose "File upload", title "Upload your video", allow only Video, max 1 file, max size 1 GB, Required.
//   2. Customize theme (palette icon): Header image = form-header.jpg, Color = #7EC25A, Font = Basic.
//   3. Send > link icon > shorten URL, and send the link to Claude for the docs.
// Rules doc: https://docs.google.com/document/d/1FNI4BDFH6z2jfWFMCe5FxkrFE8x2sdgWIFhgg7knSkU/edit

function createHotcoin9Form() {
  var RULES = 'https://docs.google.com/document/d/1FNI4BDFH6z2jfWFMCe5FxkrFE8x2sdgWIFhgg7knSkU/edit';
  var form = FormApp.create('Hotcoin 9th Anniversary Video Challenge');
  form.setDescription(
    'Film a vertical video for Hotcoin\'s 9th anniversary: your wish, your Hotcoin story, or what Hotcoin means to you. Show a 9 in it.\n\n' +
    '30 USDT in futures trial vouchers for each of the first 50 valid videos.\n' +
    '+20 USDT in futures trial vouchers for the most original and clear video.\n\n' +
    'Dec 3 to 14, 2026 (UTC+8). One entry per person and per UID. Full rules: ' + RULES + '\n\n' +
    'We are also looking for video creators to join our team. New to Hotcoin? Submit anyway.\n\n' +
    'Futures trading is high risk.');
  form.setCollectEmail(true);
  form.setLimitOneResponsePerUser(true);
  form.setAllowResponseEdits(false);
  form.setProgressBar(false);
  form.setConfirmationMessage('Thank you! We review entries in the order received. Valid entries get their futures trial vouchers on their Hotcoin UID within 7 working days.');

  form.addTextItem().setTitle('Hotcoin UID').setRequired(true)
    .setHelpText('Find it in your Hotcoin profile. New to Hotcoin? Sign up at hotcoin.com first.')
    .setValidation(FormApp.createTextValidation().requireWholeNumber().setHelpText('Numbers only').build());
  form.addTextItem().setTitle('Name or nickname').setRequired(true);
  form.addTextItem().setTitle('X or Telegram handle').setRequired(true).setHelpText('For example @yourname. We use it to contact winners.');
  form.addTextItem().setTitle('Link to your public post').setRequired(true)
    .setHelpText('Your X, TikTok or Instagram post with #ShowUsYour9 and the Hotcoin tag.')
    .setValidation(FormApp.createTextValidation().requireTextIsUrl().setHelpText('Paste the full link').build());
  // >>> Add the "Upload your video" file upload question here (see step 1 above).
  form.addMultipleChoiceItem().setTitle('What is your video about?').setRequired(true)
    .setChoiceValues(['My 9th anniversary wish', 'My Hotcoin story', 'What Hotcoin means to me'])
    .showOtherOption(true);
  form.addTextItem().setTitle('Video language').setHelpText('For example English, Portuguese, Vietnamese.');
  form.addMultipleChoiceItem().setTitle('Would you like to create videos with Hotcoin?').setRequired(true)
    .setChoiceValues(['Yes, full-time', 'Yes, part-time or freelance', 'Not right now']);
  form.addTextItem().setTitle('Portfolio or social profile').setHelpText('Optional. A link to your other videos.');
  form.addCheckboxItem().setTitle('Confirm').setRequired(true).setChoiceValues([
    'This video is my own. No AI-generated people, faces or voices.',
    'Hotcoin may use my video in the 9th anniversary recap and on its official channels.',
    'I have read the rules: first 50 valid videos, one entry per person.'])
    .setValidation(FormApp.createCheckboxValidation().requireSelectExactly(3).setHelpText('Please tick all three').build());

  Logger.log('Edit: ' + form.getEditUrl());
  Logger.log('Share: ' + form.getPublishedUrl());
}
