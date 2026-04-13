import React from 'react';
import {
  Alert,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/src/constants/colors';
import {
  CREDIT_SCORE_INFO,
  MOCK_BANNERS,
  MOCK_LOANS,
  MOCK_PRODUCTS,
  MOCK_USER,
} from '@/src/constants/mockData';
import { resetApplicationData } from '@/src/store/applicationStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function DashboardScreen() {
  const router = useRouter();
  const currentLoan = MOCK_LOANS[0];
  const hasHistory = MOCK_LOANS.length > 1;
  const featuredOffer = MOCK_BANNERS[0];

  const handleApplyNow = () => {
    resetApplicationData();
    router.push('/loan-application');
  };

  const handleViewAll = () => {
    router.push('/loan-history');
  };

  const handleDownload = (loanNumber: string) => {
    Alert.alert('Download', `Downloading statement for ${loanNumber}`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return COLORS.success;
      case 'completed':
        return COLORS.info;
      case 'pending':
        return COLORS.warning;
      default:
        return COLORS.gray400;
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => router.push('/account-details')}
          >
            <View style={styles.profileAvatar}>
              <Text style={styles.profileInitials}>
                {MOCK_USER.name
                  .split(' ')
                  .map((namePart) => namePart[0])
                  .join('')}
              </Text>
            </View>
          </TouchableOpacity>

          <Image
            source={{
              uri: 'https://customer-assets.emergentagent.com/job_fintech-otp-hub/artifacts/17yldzlx_image.png',
            }}
            style={styles.headerLogo}
            resizeMode="contain"
          />

          <TouchableOpacity
            style={styles.notificationButton}
            onPress={() => router.push('/notifications')}
          >
            <Ionicons name="notifications-outline" size={22} color={COLORS.primary} />
            <View style={styles.notificationBadge} />
          </TouchableOpacity>
        </View>

        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeText}>Welcome back,</Text>
          <Text style={styles.userName}>{MOCK_USER.name}</Text>
        </View>

        <View style={styles.creditScoreCard}>
          <View style={styles.creditScoreHeader}>
            <Text style={styles.creditScoreLabel}>Credit Score</Text>
            <TouchableOpacity>
              <Ionicons name="refresh" size={18} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.creditScoreContent}>
            <View style={styles.circularMeterOuter}>
              <View
                style={[
                  styles.circularMeterInner,
                  {
                    borderColor:
                      CREDIT_SCORE_INFO.score >= 750
                        ? '#10B981'
                        : CREDIT_SCORE_INFO.score >= 650
                          ? '#F59E0B'
                          : '#EF4444',
                    borderTopWidth: 7,
                    borderRightWidth: 7,
                    borderBottomWidth: 2,
                    borderLeftWidth: 2,
                  },
                ]}
              >
                <Text style={styles.circularScoreNumber}>{CREDIT_SCORE_INFO.score}</Text>
                <Text style={styles.circularScoreMax}>/{CREDIT_SCORE_INFO.maxScore}</Text>
              </View>
            </View>

            <View style={styles.creditScoreInfo}>
              <View
                style={[
                  styles.ratingBadge,
                  {
                    backgroundColor:
                      CREDIT_SCORE_INFO.score >= 750
                        ? '#D1FAE5'
                        : CREDIT_SCORE_INFO.score >= 650
                          ? '#FEF3C7'
                          : '#FEE2E2',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.ratingText,
                    {
                      color:
                        CREDIT_SCORE_INFO.score >= 750
                          ? '#10B981'
                          : CREDIT_SCORE_INFO.score >= 650
                            ? '#F59E0B'
                            : '#EF4444',
                    },
                  ]}
                >
                  {CREDIT_SCORE_INFO.rating}
                </Text>
              </View>
              <Text style={styles.creditScoreDescription}>{CREDIT_SCORE_INFO.description}</Text>
            </View>
          </View>
        </View>

        <View style={styles.bannersSection}>
          <Text style={styles.sectionTitle}>Exclusive Offers</Text>
          <View style={[styles.bannerCard, { backgroundColor: featuredOffer.color }]}>
            <Text style={styles.bannerTitle}>{featuredOffer.title}</Text>
            <Text style={styles.bannerSubtitle}>{featuredOffer.subtitle}</Text>
            <Text style={styles.bannerDescription}>{featuredOffer.description}</Text>
            <TouchableOpacity style={styles.bannerButton} onPress={handleApplyNow}>
              <Text style={styles.bannerButtonText}>Apply Now</Text>
              <Ionicons name="arrow-forward" size={16} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.loansSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Current Loan</Text>
            {hasHistory ? (
              <TouchableOpacity onPress={handleViewAll}>
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={styles.loanCard}>
            <View style={styles.loanHeader}>
              <View>
                <Text style={styles.loanType}>{currentLoan.type}</Text>
                <Text style={styles.loanNumber}>{currentLoan.loanNumber}</Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: getStatusColor(currentLoan.status) + '20' },
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    { color: getStatusColor(currentLoan.status) },
                  ]}
                >
                  {currentLoan.status.toUpperCase()}
                </Text>
              </View>
            </View>

            <View style={styles.loanDetails}>
              <View style={styles.loanDetailItem}>
                <Text style={styles.loanDetailLabel}>Loan Amount</Text>
                <Text style={styles.loanDetailValue}>{currentLoan.amount}</Text>
              </View>
              <View style={styles.loanDetailItem}>
                <Text style={styles.loanDetailLabel}>Monthly EMI</Text>
                <Text style={styles.loanDetailValue}>{currentLoan.emi}</Text>
              </View>
              <View style={styles.loanDetailItem}>
                <Text style={styles.loanDetailLabel}>Next Due Date</Text>
                <Text style={styles.loanDetailValue}>{currentLoan.dueDate}</Text>
              </View>
            </View>

            {currentLoan.status === 'active' ? (
              <View style={styles.loanProgressContainer}>
                <View style={styles.loanProgressBar}>
                  <View
                    style={[
                      styles.loanProgressFill,
                      { width: `${currentLoan.progress * 100}%` },
                    ]}
                  />
                </View>
                <Text style={styles.loanProgressText}>
                  {Math.round(currentLoan.progress * 100)}% Paid
                </Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={styles.downloadButton}
              onPress={() => handleDownload(currentLoan.loanNumber)}
            >
              <Ionicons name="download-outline" size={18} color={COLORS.primary} />
              <Text style={styles.downloadButtonText}>Download Statement</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.productsSection}>
          <Text style={styles.sectionTitle}>Our Products</Text>
          <View style={styles.productsGrid}>
            {MOCK_PRODUCTS.map((product) => (
              <TouchableOpacity
                key={product.id}
                style={styles.productCard}
                activeOpacity={0.75}
                onPress={handleApplyNow}
              >
                <View
                  style={[
                    styles.productIcon,
                    { backgroundColor: product.color + '20' },
                  ]}
                >
                  <Ionicons
                    name={product.icon as keyof typeof Ionicons.glyphMap}
                    size={24}
                    color={product.color}
                  />
                </View>
                <Text style={styles.productName}>{product.name}</Text>
                <Text style={styles.productDescription}>{product.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 16,
  },
  profileButton: {
    width: 44,
    height: 44,
  },
  profileAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInitials: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textWhite,
  },
  headerLogo: {
    width: 120,
    height: 40,
    flex: 1,
    marginHorizontal: 16,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.backgroundGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.error,
  },
  welcomeSection: {
    paddingHorizontal: 24,
    marginBottom: 18,
  },
  welcomeText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  creditScoreCard: {
    marginHorizontal: 24,
    backgroundColor: COLORS.backgroundGray,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  creditScoreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  creditScoreLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  creditScoreContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  circularMeterOuter: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circularMeterInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  circularScoreNumber: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  circularScoreMax: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  creditScoreInfo: {
    flex: 1,
  },
  ratingBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
  },
  creditScoreDescription: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textSecondary,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  loansSection: {
    paddingHorizontal: 24,
    marginBottom: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  loanCard: {
    backgroundColor: COLORS.backgroundGray,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  loanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  loanType: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  loanNumber: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  loanDetails: {
    gap: 12,
    marginBottom: 16,
  },
  loanDetailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  loanDetailLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  loanDetailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  loanProgressContainer: {
    marginBottom: 16,
  },
  loanProgressBar: {
    height: 8,
    backgroundColor: COLORS.gray200,
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 8,
  },
  loanProgressFill: {
    height: '100%',
    backgroundColor: COLORS.success,
  },
  loanProgressText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'right',
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.accentLight,
    borderRadius: 12,
    paddingVertical: 13,
    gap: 8,
  },
  downloadButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  productsSection: {
    marginBottom: 28,
    paddingHorizontal: 24,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
    marginTop: 14,
  },
  productCard: {
    width: (SCREEN_WIDTH - 64) / 2,
    backgroundColor: COLORS.backgroundGray,
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  productIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  productName: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
    lineHeight: 18,
  },
  productDescription: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 16,
  },
  bannersSection: {
    paddingHorizontal: 24,
    marginBottom: 28,
  },
  bannerCard: {
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 18,
    marginTop: 14,
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textWhite,
    marginBottom: 8,
  },
  bannerSubtitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textWhite,
    marginBottom: 8,
    lineHeight: 20,
    textAlign: 'left',
  },
  bannerDescription: {
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textWhite,
    opacity: 0.92,
    marginBottom: 14,
    textAlign: 'left',
  },
  bannerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.textWhite,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  bannerButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  bottomSpace: {
    height: 32,
  },
});


