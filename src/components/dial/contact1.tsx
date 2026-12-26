'use client'

import { LoaderIcon } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm, type Resolver } from 'react-hook-form'
import Turnstile from 'react-turnstile'

import type { ContactFormData } from '@/components/dial/contact-schema'

import { PrimaryLink, TextLink } from '@/components/dial/editorial'
import { CropMarks, Tape } from '@/components/dial/marks'
import { Snapshot, type SnapshotPhoto } from '@/components/dial/snapshot'
import { Button } from '@/components/dial/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/dial/ui/field'
import { Input } from '@/components/dial/ui/input'
import { Textarea } from '@/components/dial/ui/textarea'
import { enterStep } from '@/lib/dial/motion'
import { pageTitle } from '@/lib/dial/typography'
import { cn } from '@/lib/utils'

const linkClass =
  'underline decoration-border underline-offset-[6px] transition-colors hover:decoration-current'

const STUDENT_ENCLOSURES = [
  'Your CV',
  'A short research-interest statement',
  'Your current program and year',
  'Any relevant skills or experience',
]

const STUDENT_SUBJECT = 'Application for DIAL Recruitment [Semester] – Your Name'

/**
 * zod and its resolver load on demand: the form validates on submit only, so
 * nothing needs them before then.
 */
const loadSchema = () => import('@/components/dial/contact-schema')

const preloadSchema = () => {
  loadSchema().catch(() => {})
}

const lazyResolver: Resolver<ContactFormData> = async (values, context, options) => {
  try {
    const { contactFormResolver } = await loadSchema()
    return contactFormResolver(values, context, options)
  } catch {
    return {
      values: {},
      errors: {
        root: {
          type: 'load',
          message: 'The form could not load. Please reload the page and try again.',
        },
      },
    }
  }
}

interface Contact1Props {
  /** Lab contact details, from LabInfo. */
  email: string
  address: string
  scholarUrl?: string | null
  /**
   * The Payload Form (Admin → Forms) submissions are stored against. Without
   * one the form cannot be sent, and says to email the lab instead.
   */
  formId?: string | null
  /** The people who read the message, beside the form where there is room. */
  photo?: SnapshotPhoto
  className?: string
  onSubmit?: (data: ContactFormData) => Promise<void>
}

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

const RequiredMark = () => (
  <span aria-hidden className="text-destructive">
    *
  </span>
)

const fieldA11y = (name: string, invalid: boolean) => ({
  'aria-required': true,
  'aria-invalid': invalid,
  'aria-describedby': invalid ? `${name}-error` : undefined,
})

/**
 * Two-Door Split: the message form sits directly above the fold on the left
 * with lab contact details quietly underneath, while students see their own
 * taped email-application card immediately on the right — letting spatial
 * separation replace triage paragraphs.
 */
const Contact1 = ({
  email,
  address,
  scholarUrl,
  formId,
  photo,
  className,
  onSubmit,
}: Contact1Props) => {
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileKey, setTurnstileKey] = useState(0)
  // Bot honeypot: people never see or fill it (docs/guides/forms.md).
  const [website, setWebsite] = useState('')

  const form = useForm<ContactFormData>({
    resolver: lazyResolver,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: { name: '', email: '', message: '' },
  })

  const applyHref = email
    ? `mailto:${email}?subject=${encodeURIComponent(STUDENT_SUBJECT)}`
    : '/join-us'

  const handleFormSubmit = async (data: ContactFormData) => {
    if (!onSubmit && TURNSTILE_SITE_KEY && !turnstileToken) {
      form.setError('root', {
        message: 'Please complete the verification check above the button, then send again.',
      })
      return
    }
    try {
      if (onSubmit) {
        await onSubmit(data)
      } else {
        if (!formId) throw new Error('No contact form is configured')
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        }
        if (TURNSTILE_SITE_KEY) headers['cf-turnstile-token'] = turnstileToken
        const response = await fetch('/api/form-submissions', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            form: formId,
            submissionData: [
              { field: 'name', value: data.name },
              { field: 'email', value: data.email },
              { field: 'message', value: data.message },
              { field: 'website', value: website },
            ],
          }),
        })
        if (!response.ok) {
          throw new Error('Contact form request failed')
        }
      }
      setIsSubmitted(true)
      setTurnstileToken('')
      setTurnstileKey((k) => k + 1)
      form.reset()
    } catch {
      setTurnstileToken('')
      setTurnstileKey((k) => k + 1)
      form.setError('root', {
        message: email
          ? `Something went wrong. Please try again, or email ${email}.`
          : 'Something went wrong. Please try again.',
      })
    }
  }

  return (
    <section className={cn('relative isolate container pt-14 pb-20 md:pt-20 md:pb-24', className)}>
      <CropMarks className="ink-mark-soft top-6 md:top-10" />
      <div className="enter relative w-fit" style={enterStep(0)}>
        <h1 className={pageTitle}>Get in touch</h1>
      </div>

      <div className="relative mt-10 grid grid-cols-1 gap-12 pt-8 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-16">
        <span
          aria-hidden
          className="ink-rule enter-rule absolute inset-x-0 top-0 h-px"
          style={enterStep(1)}
        />

        {/* Left door: direct message form + lab details */}
        <div className="enter flex flex-col gap-10" style={enterStep(2)}>
          <form
            noValidate
            onSubmit={form.handleSubmit(handleFormSubmit)}
            onFocus={preloadSchema}
            onInput={() => setIsSubmitted(false)}
            id="contact-form"
            className="z-10 max-w-xl scroll-mt-24"
          >
            <div role="status">
              {isSubmitted && (
                <p className="border-brand text-brand ease-snappy mb-6 border-l-2 py-1 pl-3 text-sm transition-[opacity,translate] duration-300 starting:translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0">
                  Thank you. We&apos;ll be in touch soon.
                </p>
              )}
            </div>

            <FieldGroup className="gap-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <Controller
                  control={form.control}
                  name="name"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>
                        Name <RequiredMark />
                      </FieldLabel>
                      <Input
                        {...field}
                        id={field.name}
                        autoComplete="name"
                        {...fieldA11y(field.name, fieldState.invalid)}
                        placeholder="Your name"
                      />
                      {fieldState.invalid && (
                        <FieldError id={`${field.name}-error`} errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                <Controller
                  control={form.control}
                  name="email"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>
                        Email <RequiredMark />
                      </FieldLabel>
                      <Input
                        {...field}
                        id={field.name}
                        type="email"
                        inputMode="email"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        autoComplete="email"
                        {...fieldA11y(field.name, fieldState.invalid)}
                        placeholder="you@example.com"
                      />
                      {fieldState.invalid && (
                        <FieldError id={`${field.name}-error`} errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>

              <Controller
                control={form.control}
                name="message"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>
                      Message <RequiredMark />
                    </FieldLabel>
                    <Textarea
                      {...field}
                      id={field.name}
                      {...fieldA11y(field.name, fieldState.invalid)}
                      placeholder="Collaboration, media enquiry, or general question…"
                      className="min-h-36"
                    />
                    {fieldState.invalid && (
                      <FieldError id={`${field.name}-error`} errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <div
                aria-hidden
                className="pointer-events-none absolute -left-[9999px] size-px overflow-hidden opacity-0"
              >
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
              </div>

              {TURNSTILE_SITE_KEY && (
                <Turnstile
                  key={turnstileKey}
                  sitekey={TURNSTILE_SITE_KEY}
                  refreshExpired="auto"
                  onVerify={setTurnstileToken}
                  onExpire={() => setTurnstileToken('')}
                  onError={() => {
                    setTurnstileToken('')
                    form.setError('root', {
                      message: email
                        ? `Verification check could not load. Please disable content blockers, or email ${email}.`
                        : 'Verification check could not load. Please disable content blockers and try again.',
                    })
                  }}
                  onTimeout={() => setTurnstileToken('')}
                />
              )}

              {form.formState.errors.root && (
                <p role="alert" className="text-sm text-destructive">
                  {form.formState.errors.root.message}
                </p>
              )}

              <Button
                type="submit"
                size="lg"
                className="ease-snappy w-fit rounded-full px-5 transition-transform duration-150 active:scale-[0.97]"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? (
                  <>
                    <LoaderIcon
                      aria-hidden
                      className="mr-2 size-4 animate-spin motion-reduce:animate-none"
                    />
                    Sending…
                  </>
                ) : (
                  'Send message'
                )}
              </Button>
            </FieldGroup>
          </form>

          <dl className="max-w-xl text-sm">
            <div className="grid grid-cols-[6rem_1fr] gap-4 border-t border-border py-3">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="min-w-0 wrap-anywhere">
                <a href={`mailto:${email}`} className={linkClass}>
                  {email}
                </a>
              </dd>
            </div>
            <div className="grid grid-cols-[6rem_1fr] gap-4 border-t border-border py-3">
              <dt className="text-muted-foreground">Address</dt>
              <dd className="text-pretty">{address}</dd>
            </div>
            <div className="grid grid-cols-[6rem_1fr] gap-4 border-y border-border py-3">
              <dt className="text-muted-foreground">Elsewhere</dt>
              <dd className="flex flex-wrap gap-x-4 gap-y-1">
                {scholarUrl && (
                  <a
                    href={scholarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    Google Scholar
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
                <a
                  href="https://www.researchgate.net/profile/Nova_Ahmed"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  ResearchGate
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </dd>
            </div>
          </dl>
        </div>

        {/* Right door: dedicated student application card + lab photo */}
        <aside className="enter flex flex-col gap-8" style={enterStep(3)}>
          <div className="relative rounded-sm border border-ink/35 bg-card px-6 pt-7 pb-7 shadow-[0_1px_0_0_var(--paper-line),0_18px_40px_-28px_rgba(0,0,0,0.45)]">
            <Tape />
            <p className="text-brand inline-flex items-center gap-1.5 text-xs font-medium">
              <span className="bg-brand size-1.5 rounded-full" />
              Open year-round
            </p>
            <h2 className="font-display mt-3 text-2xl leading-snug">Joining as a student?</h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {STUDENT_ENCLOSURES.map((item) => (
                <li
                  key={item}
                  className="border-ink/30 bg-ink/6 rounded-[0.35rem] border px-2.5 py-1 text-xs"
                >
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-5">
              <PrimaryLink href={applyHref}>Apply by email</PrimaryLink>
              <TextLink href="/join-us" className="text-muted-foreground hover:text-foreground">
                How to join
              </TextLink>
            </div>
          </div>

          {photo && <Snapshot photo={photo} sizes="24rem" className="max-w-sm max-lg:hidden" />}
        </aside>
      </div>
    </section>
  )
}

export { Contact1 }
