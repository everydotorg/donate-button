import {DonationFrequency} from 'src/components/widget/types/DonationFrequency';
import {
	AvailablePaymentMethods,
	PaymentMethod
} from 'src/components/widget/types/PaymentMethod';
import {
	DonateUrlParameters,
	UTM_QUERY_PARAM
} from 'src/components/widget/types/UrlParams';
import {WidgetConfig} from 'src/components/widget/types/WidgetConfig';
import {STAGING_BASE_URL} from 'src/constants/url';

const MAX_AMOUNT_SUGGESTIONS = 5;
const STAGING_HOSTNAME = new URL(STAGING_BASE_URL).hostname;

/**
 * Just for backwards compatibility
 * @deprecated
 */
enum OLD_DonateUrlParameters {
	MIN_AMOUNT = 'minAmount',
	THEME_COLOR = 'themeColor'
}

function methodsFromString(string?: string | null) {
	if (!string) return;
	return string
		.split(',')
		.filter((method): method is PaymentMethod =>
			AvailablePaymentMethods.includes(method as PaymentMethod)
		);
}

function frequencyFromString(string?: string | null) {
	if (!string) return;
	return Object.values(DonationFrequency).find(
		(frequency) => frequency.toUpperCase() === string.toUpperCase()
	);
}

function addAmountsFromString(string?: string | null) {
	if (!string) return;
	return string
		.split(',')
		.map(Number.parseFloat)
		.filter(Boolean)
		.slice(0, MAX_AMOUNT_SUGGESTIONS);
}

function intFromString(string?: string | null) {
	if (!string) return;
	const number = Number.parseInt(string, 10);
	return Number.isNaN(number) ? undefined : number;
}

/** Present means true, unless it's 0 or false */
function booleanFromString(string?: string | null) {
	if (string === null || string === undefined) return;
	return string !== '0' && string.toLowerCase() !== 'false';
}

/** Link parameters the widget sets itself or doesn't support */
const NOT_PASSED_THROUGH: string[] = [
	DonateUrlParameters.METHOD,
	DonateUrlParameters.AMOUNT,
	DonateUrlParameters.FREQUENCY,
	DonateUrlParameters.STOCK_AMOUNT,
	DonateUrlParameters.STOCK_SYMBOL,
	DonateUrlParameters.CRYPTO_AMOUNT,
	DonateUrlParameters.CRYPTO_CURRENCY,
	DonateUrlParameters.GIFT_CARD_CODE,
	DonateUrlParameters.PRIVATE_NOTE,
	DonateUrlParameters.PUBLIC_TESTIMONY,
	DonateUrlParameters.CUSTOM_FIELD_RESPONSES,
	DonateUrlParameters.REQUIRE_SHARE_INFO,
	DonateUrlParameters.NO_EXIT,
	DonateUrlParameters.SUCCESS_URL,
	DonateUrlParameters.EXIT_URL,
	DonateUrlParameters.ENTRY_POINT,
	UTM_QUERY_PARAM.utm_campaign,
	UTM_QUERY_PARAM.utm_medium
];

function getLinkParams(searchParameters: URLSearchParams) {
	return Object.fromEntries(
		Array.from(searchParameters.entries()).filter(
			([key]) => !NOT_PASSED_THROUGH.includes(key)
		)
	);
}

function removeEmptyValues<T extends Record<string, unknown>>(object: T): T {
	return Object.fromEntries(
		Object.entries(object).filter(([, value]) => value !== undefined)
	) as T;
}

export function parseDonateUrl(
	urlString: string
): (Partial<WidgetConfig> & {nonprofitSlug: string}) | undefined {
	const url = new URL(urlString);

	const fundraiserSlug = url.pathname.split('/f/')[1];
	const nonprofitSlug = url.pathname.split('/')[1];

	const searchParameters = new URLSearchParams(url.search);
	const methods = methodsFromString(
		searchParameters.get(DonateUrlParameters.METHOD)
	);
	const frequency = frequencyFromString(
		searchParameters.get(DonateUrlParameters.FREQUENCY)
	);
	const amount = intFromString(
		searchParameters.get(DonateUrlParameters.AMOUNT)
	);
	const monthlyTitle =
		searchParameters.get(DonateUrlParameters.MONTHLY_TITLE) ?? undefined;

	const addAmounts = addAmountsFromString(
		searchParameters.get(DonateUrlParameters.SUGGESTED_AMOUNTS)
	);
	const utmSource =
		searchParameters.get(UTM_QUERY_PARAM.utm_source) ?? undefined;

	const minAmount =
		intFromString(searchParameters.get(DonateUrlParameters.MIN_VALUE)) ??
		intFromString(searchParameters.get(OLD_DonateUrlParameters.MIN_AMOUNT));

	const designation =
		searchParameters.get(DonateUrlParameters.DESIGNATION) ?? undefined;

	const requireShareInfo = booleanFromString(
		searchParameters.get(DonateUrlParameters.REQUIRE_SHARE_INFO)
	);

	const primaryColorFromUrl =
		searchParameters.get(DonateUrlParameters.THEME_COLOR) ??
		searchParameters.get(OLD_DonateUrlParameters.THEME_COLOR) ??
		undefined;
	const primaryColor = primaryColorFromUrl
		? primaryColorFromUrl.startsWith('#')
			? primaryColorFromUrl
			: `#${primaryColorFromUrl}`
		: undefined;

	const webhookToken =
		searchParameters.get(DonateUrlParameters.PARTNER_WEBHOOK_TOKEN) ??
		undefined;
	const partnerMetadata =
		searchParameters.get(DonateUrlParameters.PARTNER_METADATA) ?? undefined;
	const code = searchParameters.get(DonateUrlParameters.CODE) ?? undefined;

	if (!nonprofitSlug) {
		return;
	}

	const staging = url.hostname === STAGING_HOSTNAME || undefined;

	return removeEmptyValues({
		fundraiserSlug,
		nonprofitSlug,
		frequency,
		defaultFrequency: frequency,
		methods,
		monthlyTitle,
		addAmounts,
		utmSource,
		amount,
		defaultDonationAmount: amount,
		minDonationAmount: minAmount,
		primaryColor,
		designation,
		requireShareInfo,
		webhookToken,
		partnerMetadata,
		code,
		linkParams: getLinkParams(searchParameters),
		staging
	});
}
