import { type CollectionBeforeValidateHook, type Plugin, ValidationError } from 'payload'

/**
 * DIAL has one PI, and its pages show the first person whose role is `director`. Giving the
 * role to someone else is refused until the PI's own role changes. This is DIAL's rule, not
 * LabKit's: another Lab may have several leads.
 */
const keepSingleDirector: CollectionBeforeValidateHook = async ({ data, originalDoc, req }) => {
  // Only when the role is being given, so the PI's own record always saves.
  if (data?.role !== 'director' || originalDoc?.role === 'director') return data

  const { docs } = await req.payload.find({
    collection: 'team',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    req,
    where: { role: { equals: 'director' } },
  })
  const pi = docs[0]
  if (!pi) return data

  throw new ValidationError({
    collection: 'team',
    errors: [
      {
        message: `${pi.name} is already the Principal Investigator. Change their role first.`,
        path: 'role',
      },
    ],
  })
}

/** Goes after labkitPlugin, which adds the collection it hooks. */
export const singleDirectorPlugin: Plugin = (config) => ({
  ...config,
  collections: config.collections?.map((collection) =>
    collection.slug === 'team'
      ? {
          ...collection,
          hooks: {
            ...collection.hooks,
            beforeValidate: [...(collection.hooks?.beforeValidate ?? []), keepSingleDirector],
          },
        }
      : collection,
  ),
})
