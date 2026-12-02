# Shreeji Khajur Dudh – Vercel + Neon (Gujarati Setup)

આ project તમારી હાલની Gujarati app ના design અને મુખ્ય features જાળવીને Vercel API + Neon PostgreSQL cloud database સાથે બનાવ્યું છે. Supabase નો ઉપયોગ નથી.

## ZIP માં શું છે?
- `index.html` – app frontend
- `api/` – login, data, save, delete, restore અને password માટે Vercel serverless API
- `lib/server.js` – database connection, password hashing અને signed session validation
- `package.json` – જરૂરી dependency
- `vercel.json` – Vercel configuration

## 1. Neon database બનાવો
1. https://neon.tech પર account બનાવો અને New Project કરો.
2. Neon dashboard માંથી connection string copy કરો (Pooled connection string પસંદ કરવી યોગ્ય છે).
3. Connection string private રાખો. તેને HTML અથવા public GitHub file માં ક્યારેય ન મૂકો.

Tables app પહેલી API request પર આપમેળે બનાવશે; અલગ SQL paste કરવાની જરૂર નથી.

## 2. Vercel પર deploy કરો
1. ZIP extract કરો.
2. આખું folder GitHub repository માં upload કરો.
3. https://vercel.com પર જાઓ → Add New → Project → GitHub repo Import કરો.
4. Framework Preset: Other રાખો.
5. Build Command ખાલી રાખો; Output Directory `.` રાખો.
6. Deploy પહેલાં Environment Variables ઉમેરો:

| Variable | Value |
|---|---|
| `DATABASE_URL` | Neon નું connection string |
| `JWT_SECRET` | લાંબી random secret string, ઓછામાં ઓછા 32 અક્ષર |
| `OWNER_PASSWORD` | Owner માટે શરૂઆતનો મજબૂત password (8+ અક્ષર) |
| `STAFF_PASSWORD` | Staff માટે શરૂઆતનો મજબૂત password (8+ અક્ષર) |

7. Environment Variables ઉમેર્યા પછી Deploy કરો. પછી URL ખોલીને Owner / Staff login તપાસો.

**ખાસ:** `OWNER_PASSWORD` અને `STAFF_PASSWORD` પહેલી વાર database users બનાવતી વખતે વપરાય છે. એકવાર user બની ગયા પછી આ env values બદલવાથી હાલનો password આપમેળે બદલાતો નથી. Staff password app માં Owner login થી બદલી શકાય છે.

## 3. Login અને password
- Login screen માં Owner અથવા Staff પસંદ કરો અને સંબંધિત password નાખો.
- Owner જ app માં Staff password બદલી શકે છે; backend Owner session ચેક કરે છે.
- Staff ને password change screen દેખાતી નથી.
- Passwords database માં scrypt hash રૂપે જ સંગ્રહાય છે; plain password રાખવામાં આવતો નથી.

## 4. બધા મોબાઇલમાં ડેટા
- બધા ફોનમાં એ જ Vercel URL ખોલો.
- દરેક ફોનમાં Staff login (અથવા Owner login) કરો.
- ડેટા Neon database માં સેવ થાય છે.
- બીજા ફોનમાં ફેરફાર સામાન્ય રીતે 5 સેકન્ડની અંદર આપમેળે દેખાશે.
- એક જ record ને બે ફોનમાં એકસાથે edit કરવાનું ટાળો.

## 5. જૂના app નો ડેટા લાવવો
જૂની app માંથી JSON Backup ડાઉનલોડ કરો. નવી app માં Owner તરીકે login કરો અને Backup Restore કરો. Restore હાલના cloud sales અને expenses ને backup data થી replace કરે છે. પહેલાં backup રાખવો.

## Features
- Gujarati dashboard અને product menu
- Sales add/edit/delete
- Expenses add/edit/delete
- Daily / total sales, expense અને profit
- Daily report, print અને CSV export
- JSON backup / restore
- Owner / Staff login
- Cloud database અને automatic cross-device refresh

## નોંધ અને મર્યાદા
- Vercel hosting માટે છે; Neon cloud database છે. બંને સાથે જ multi-device data sync શક્ય બને છે.
- આ ZIP ને તમારા Neon અને Vercel account માં deploy કર્યા વગર live app તરીકે ચકાસી શકાતું નથી. Deploy સમયે ઉપરના ચાર environment variables ઉમેરવા ફરજિયાત છે.
- API routes ને `api/` folder માં જ રાખવા.
- `DATABASE_URL` અને `JWT_SECRET` કોઈની સાથે share ન કરશો.
