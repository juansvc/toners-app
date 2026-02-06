import { useValues } from '@src/context/valuesContext'
import type { CategoryNode } from '@src/services/categories'
import { commonStyles } from '@src/style/commonStyle.css'
import { windowHeight, windowWidth } from '@src/themes/appConstant'
import { Feather } from '@expo/vector-icons'
import React, { useState } from 'react'
import {
    Image,
    LayoutAnimation,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    UIManager,
    View,
} from 'react-native'
import appColors from '@src/themes/appColors'

// Enable LayoutAnimation for Android
if (
    Platform.OS === 'android' &&
    UIManager.setLayoutAnimationEnabledExperimental
) {
    UIManager.setLayoutAnimationEnabledExperimental(true)
}

// ... imports

interface CategoryAccordionProps {
    category: CategoryNode
    onPress: (category: CategoryNode) => void
    level?: number
    // Controlled props for root level, optional for recursive
    isExpanded?: boolean
    onToggle?: () => void
    renderApiIcon?: (category: CategoryNode, expanded: boolean) => React.ReactNode
}

export function CategoryAccordion({
    category,
    onPress,
    level = 0,
    isExpanded,
    onToggle,
    renderApiIcon,
}: CategoryAccordionProps) {
    const [internalExpanded, setInternalExpanded] = useState(false)
    const { textColorStyle, iconColorStyle, isDark } = useValues()

    // Determine if this instance is controlled (props provided)
    const isControlled = isExpanded !== undefined
    // Final expanded state
    const expanded = isControlled ? isExpanded : internalExpanded

    // A category has children if 'children' array exists and is not empty
    const hasChildren = category.children && category.children.length > 0

    const toggleExpand = () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut)
        if (isControlled && onToggle) {
            onToggle()
        } else {
            setInternalExpanded(!internalExpanded)
        }
    }

    const handlePress = () => {
        if (hasChildren) {
            toggleExpand()
        } else {
            onPress(category)
        }
    }

    // Dynamic styles based on theme and state
    const itemBackgroundColor = isDark
        ? expanded
            // ... rest logic same
            ? 'rgba(255,255,255,0.05)'
            : 'transparent'
        : expanded
            ? 'rgba(0,0,0,0.03)'
            : 'transparent'

    const paddingLeft = windowWidth(15) + level * windowWidth(15)
    const fontSize = level === 0 ? 15 : 14
    const fontWeight = level === 0 ? '600' : '400'

    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={[
                    styles.itemContainer,
                    {
                        paddingLeft,
                        backgroundColor: itemBackgroundColor,
                        borderBottomColor: isDark
                            ? 'rgba(255,255,255,0.1)'
                            : 'rgba(0,0,0,0.05)',
                    },
                ]}
                onPress={handlePress}
                activeOpacity={0.7}
            >
                <View style={styles.row}>
                    {/* Icon Section - Left side as requested, ONLY for root categories (level 0) */}
                    {level === 0 && (
                        <View style={styles.iconContainer}>
                            {renderApiIcon ? (
                                renderApiIcon(category, expanded)
                            ) : category.image ? (
                                <Image
                                    source={{ uri: category.image }}
                                    style={{ width: 24, height: 24, resizeMode: 'contain' }}
                                />
                            ) : category.icon ? (
                                // Fallback if 'icon' contains a URL or just a name?
                                // Optimized for API 'icon' field which might be a name or URL.
                                // Assuming it might be a name that we can't easily resolve without a library,
                                // or a URL. Simple heuristic: if it has http, it's an image.
                                category.icon.startsWith('http') ||
                                    category.icon.startsWith('/') ? (
                                    <Image
                                        source={{ uri: category.icon }}
                                        style={{
                                            width: 24,
                                            height: 24,
                                            resizeMode: 'contain',
                                            tintColor: iconColorStyle,
                                        }}
                                    />
                                ) : (
                                    // If it's just a name (e.g. "CiLaptop"), and we don't have a dynamic loader,
                                    // we fallback to text/emoji or generic icon to avoid broken generic squares.
                                    // For now, let's use a generic generic icon if we can't resolve the name, or
                                    // try to display it if it might be an emoji chars.
                                    <Text style={{ color: iconColorStyle, fontSize: 18 }}>•</Text>
                                )
                            ) : (
                                <Text style={{ color: iconColorStyle, fontSize: 18 }}>
                                    {level === 0 ? '📁' : '•'}
                                </Text>
                            )}
                        </View>
                    )}

                    {/* Title Section */}
                    <View style={styles.textContainer}>
                        <Text
                            style={[
                                styles.title,
                                {
                                    color: expanded ? '#4D66FF' : textColorStyle,
                                    fontSize: fontSize,
                                    fontWeight: fontWeight as any,
                                    fontFamily: commonStyles.fontFamily,
                                },
                            ]}
                        >
                            {category.name}
                        </Text>
                        {category.product_count !== undefined &&
                            category.product_count > 0 && (
                                <Text style={[styles.count, { color: iconColorStyle }]}>
                                    ({category.product_count})
                                </Text>
                            )}
                    </View>

                    {/* Chevron/Arrow Section */}
                    {hasChildren && (
                        <View style={styles.chevronContainer}>
                            <View
                                style={{
                                    transform: [{ rotate: expanded ? '180deg' : '0deg' }],
                                }}
                            >
                                <Feather name="chevron-down" size={20} color={iconColorStyle} />
                            </View>
                        </View>
                    )}
                </View>
            </TouchableOpacity >

            {/* Children Section */}
            {
                expanded && hasChildren && (
                    <View style={styles.childrenContainer}>
                        {category.children!.map((child, index) => (
                            <CategoryAccordion
                                key={`cat-${child.id || index}-${child.name}`}
                                category={child}
                                onPress={onPress}
                                level={level + 1}
                                renderApiIcon={renderApiIcon} // Pass down the icon renderer
                            />
                        ))}
                    </View>
                )
            }
        </View >
    )
}

const styles = StyleSheet.create({
    container: {
        overflow: 'hidden',
    },
    itemContainer: {
        paddingVertical: windowHeight(14),
        paddingRight: windowWidth(20),
        borderBottomWidth: 1,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: windowWidth(28),
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: windowWidth(12),
    },
    textContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    title: {},
    count: {
        fontSize: 12,
        marginLeft: 6,
        opacity: 0.7,
    },
    chevronContainer: {
        paddingLeft: 10,
    },
    childrenContainer: {
        // Optional: add separate background for children area
    },
})
