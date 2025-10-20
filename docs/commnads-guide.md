# ts
npx tsc --noEmit --skipLibCheck

# Turbo

turbo run dev --dry-run
npx turbo run dev --dry-run
npx turbo run dev --output-logs=new-only


# pmpmp
pnpm --filter server dev

# prisma
npx prisma migrate reset --force
npx prisma db push
npx prisma db seed
npx prisma studio --browser none
tsx verify-schema.ts

