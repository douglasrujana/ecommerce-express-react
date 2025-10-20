# ts
npx tsc --noEmit --skipLibCheck

# Turbo
turbo run dev --dry-run
npx turbo run dev --dry-run
npx turbo run dev --output-logs=new-only

# pmpmp
pnpm list --depth 0
pnpm --filter server dev
pnpm turbpo dev --dry-run

# prisma
npm run prisma:studio
npx prisma migrate reset --force
npx prisma db push
npx prisma db seed
npx prisma studio --browser none


tsx verify-schema.ts
npx tsx watch ./index.ts


git reset sapi.txt

# curl
curl http://localhost:3001/api/orders

# Pendiente
Deshabilitó CategoryStats temporalmente (puedes habilitarlo después) 
taskkill /f /im node.exe
