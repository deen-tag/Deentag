// Textes des pages légales (français). Tout ce qui est entre [crochets] est à compléter.
export const LEGAL_LINKS = {
  fr: ['Mentions légales', 'Confidentialité', 'Conditions de vente'],
  en: ['Legal notice', 'Privacy', 'Terms of sale'],
  es: ['Aviso legal', 'Privacidad', 'Condiciones de venta'],
  de: ['Impressum', 'Datenschutz', 'Verkaufsbedingungen'],
  it: ['Note legali', 'Privacy', 'Condizioni di vendita'],
  nl: ['Juridische informatie', 'Privacy', 'Verkoopvoorwaarden'],
  pt: ['Aviso legal', 'Privacidade', 'Condições de venda'],
  tr: ['Yasal bilgiler', 'Gizlilik', 'Satış koşulları'],
};

export const LEGAL_SLUGS = ['mentions-legales', 'confidentialite', 'cgv'];

const CONTACT = '<a href="mailto:deentag.pro@gmail.com">deentag.pro@gmail.com</a>';

export const LEGAL_PAGES = {
  'mentions-legales': {
    title: 'Mentions légales',
    html: `
<h2>Éditeur du site</h2>
<p>[Prénom et NOM], entrepreneur individuel (micro-entreprise)<br>
Nom commercial : DeenTag<br>
Adresse : [adresse professionnelle]<br>
SIREN : [numéro SIREN]<br>
Immatriculation : [registre et ville]<br>
TVA : [« TVA non applicable, article 293 B du CGI » ou numéro de TVA]<br>
Téléphone : [numéro]<br>
E-mail : ${CONTACT}</p>
<h2>Directeur de la publication</h2>
<p>[Prénom et NOM]</p>
<h2>Hébergeur</h2>
<p>Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis<br>
<a href="https://vercel.com" rel="noopener">vercel.com</a></p>
<h2>Propriété intellectuelle</h2>
<p>Le nom DeenTag, le logo, les illustrations et les textes du site ne peuvent pas être repris sans autorisation. Les textes et audios du Coran proviennent de services tiers, qui conservent leurs droits.</p>`,
  },
  confidentialite: {
    title: 'Politique de confidentialité',
    html: `
<p>Responsable du traitement : [Prénom et NOM], DeenTag. Contact : ${CONTACT}</p>
<h2>Liste d'attente</h2>
<p>Si vous vous inscrivez pour être prévenu du lancement, nous recevons votre adresse e-mail, le modèle choisi, la langue et la date. Ces données servent uniquement à vous informer de l'ouverture des commandes, avec votre accord.<br>
Elles sont transmises par [nom du service qui reçoit les inscriptions] ou par e-mail (Gmail, Google).<br>
Durée de conservation : [durée, par exemple jusqu'au lancement puis 12 mois].</p>
<h2>Position (heures de prière)</h2>
<p>Elle n'est demandée que si vous l'autorisez. Vos coordonnées, arrondies, sont enregistrées sur votre appareil et envoyées à AlAdhan (calcul des horaires) et à BigDataCloud (nom de la ville).</p>
<h2>Ce qui reste sur votre appareil</h2>
<p>Langue, thème, favoris, progression et profils (y compris les prénoms saisis dans l'espace enfants) sont enregistrés dans votre navigateur. DeenTag ne les reçoit pas. Vous pouvez les effacer en supprimant les données du site dans votre navigateur.</p>
<h2>Cookie</h2>
<p>Un seul cookie, <em>deentag_locale</em>, mémorise votre langue pendant un an. Le site n'utilise ni publicité ni outil de mesure d'audience.</p>
<h2>Services tiers</h2>
<p>Pour s'afficher, le site fait appel à Vercel (hébergement), Google Fonts (polices), Al Quran Cloud et Islamic Network (textes et audios du Coran). Ces services reçoivent votre adresse IP. Certains sont situés hors de l'Union européenne, notamment aux États-Unis.</p>
<h2>Vos droits</h2>
<p>Vous pouvez demander l'accès, la correction, la suppression ou la copie de vos données, vous opposer à leur usage ou retirer votre accord, en écrivant à ${CONTACT}. Vous pouvez aussi saisir la <a href="https://www.cnil.fr" rel="noopener">CNIL</a>.</p>`,
  },
  cgv: {
    title: 'Conditions générales de vente',
    html: `
<p><strong>La vente n'est pas encore ouverte.</strong> Aucun paiement n'est demandé aujourd'hui. Ces conditions sont un projet, qui sera complété avant l'ouverture des commandes.</p>
<h2>Vendeur</h2>
<p>[Prénom et NOM], DeenTag, [adresse], SIREN [numéro]. Contact : ${CONTACT}</p>
<h2>Produit et prix</h2>
<p>Montre DeenTag avec puce NFC, modèle homme ou femme. Prix : [prix] € TTC. Frais de livraison : [montant], indiqués avant la validation de la commande.</p>
<h2>Commande et paiement</h2>
<p>La commande est confirmée par e-mail. Moyens de paiement : [moyens de paiement].</p>
<h2>Livraison</h2>
<p>Zones desservies : [pays]. Délai : [nombre] jours après la commande.</p>
<h2>Droit de rétractation</h2>
<p>Vous avez 14 jours à compter de la réception pour vous rétracter, sans donner de motif, en ligne [lien vers la fonction de rétractation, à mettre en place] ou par e-mail à ${CONTACT}. Vous renvoyez le produit dans les 14 jours suivants. Frais de retour : [à votre charge ou pris en charge]. Le remboursement intervient dans les 14 jours après votre demande ; il peut attendre la réception du produit ou la preuve de son envoi.</p>
<p>Exemple de message : « Je me rétracte de ma commande n° …, reçue le …. Nom, adresse, date. »</p>
<h2>Garanties légales</h2>
<p>Vous bénéficiez de la garantie légale de conformité pendant 2 ans à compter de la livraison, et de la garantie contre les vices cachés pendant 2 ans à compter de leur découverte.</p>
<h2>Réclamations et médiation</h2>
<p>Écrivez d'abord à ${CONTACT}. Sans solution, vous pouvez saisir gratuitement le médiateur de la consommation : [nom, adresse et site du médiateur].</p>
<h2>Droit applicable</h2>
<p>Droit français.</p>`,
  },
};
